import { NonRetriableError } from "inngest";
import { z } from "zod";
import { inngest } from "./client";
import { adminClient } from "@/lib/supabase/server";
import { openToken } from "@/lib/crypto";
import { githubMonth } from "@/lib/github";
import { buildStory, monthWindows } from "@/lib/story/engine";
import { storySchema, type MonthSnapshot, type Person } from "@/lib/story/types";
import { dispatchJob } from "@/lib/jobs";
const jobIdSchema = z.string().uuid();
async function liveJob(id: string) {
  const db = adminClient(),
    { data, error } = await db
      .from("import_jobs")
      .select("id,user_id,year,status,token_ciphertext,expires_at")
      .eq("id", id)
      .maybeSingle();
  if (error) throw new Error("import_read_failed");
  if (
    !data ||
    !["queued", "running"].includes(data.status) ||
    new Date(data.expires_at).getTime() <= Date.now() ||
    !data.token_ciphertext
  )
    throw new NonRetriableError("import_expired_or_removed");
  return data;
}
export const importStory = inngest.createFunction(
  {
    id: "import-builder-story-v1",
    triggers: { event: "builder/story.requested" },
    retries: 4,
    concurrency: [{ limit: 12 }, { limit: 1, key: "event.data.jobId" }],
    idempotency: "event.data.jobId",
    onFailure: async ({ event }) => {
      const id = jobIdSchema.safeParse(event.data.event.data.jobId);
      if (!id.success) return;
      const { error } = await adminClient()
        .from("import_jobs")
        .update({
          status: "failed",
          error_code: "import_failed",
          token_ciphertext: null,
          finished_at: new Date().toISOString(),
        })
        .eq("id", id.data)
        .in("status", ["queued", "running"]);
      if (error) throw new Error("Could not clear failed import");
    },
  },
  async ({ event, step }) => {
    const id = jobIdSchema.parse(event.data.jobId);
    const context = await step.run("load-public-profile", async () => {
      const job = await liveJob(id),
        db = adminClient();
      const { data, error } = await db
        .from("profiles")
        .select("github_id,login,display_name,avatar_url,location")
        .eq("user_id", job.user_id)
        .single();
      if (error || !data) throw new NonRetriableError("profile_removed");
      const { error: updateError } = await db
        .from("import_jobs")
        .update({ status: "running" })
        .eq("id", id)
        .eq("status", "queued");
      if (updateError) throw new Error("Could not start import");
      return {
        year: job.year,
        asOf: new Date().toISOString(),
        person: {
          id: data.github_id,
          login: data.login,
          name: data.display_name,
          avatarUrl: data.avatar_url,
          location: data.location,
        } satisfies Person,
      };
    });
    const months: MonthSnapshot[] = [];
    for (const window of monthWindows(context.year, new Date(context.asOf))) {
      const result = await step.run("public-month-" + window.month, async () => {
        const job = await liveJob(id);
        // Token stays inside this step; never returned to Inngest or put into events.
        return githubMonth(
          openToken(job.token_ciphertext, job.user_id),
          context.person.login,
          window.month,
          window.from,
          window.to,
        );
      });
      months.push(result);
    }
    await step.run("save-story-and-erase-token", async () => {
      const story = storySchema.parse(
        buildStory(context.person, months, context.year, context.asOf),
      );
      const { data, error } = await adminClient().rpc("complete_import", {
        p_job_id: id,
        p_story: story,
      });
      if (error) throw new Error("story_persist_failed");
      if (!data) throw new NonRetriableError("import_expired_or_removed");
      return { saved: true };
    });
    return { jobId: id, status: "completed" };
  },
);
export const recoverImports = inngest.createFunction(
  { id: "recover-import-outbox-v1", triggers: { cron: "*/5 * * * *" }, concurrency: 1 },
  async ({ step }) => {
    await step.run("expire-and-erase", async () => {
      const { error } = await adminClient()
        .from("import_jobs")
        .update({
          status: "failed",
          error_code: "expired",
          token_ciphertext: null,
          finished_at: new Date().toISOString(),
        })
        .in("status", ["queued", "running"])
        .lt("expires_at", new Date().toISOString());
      if (error) throw new Error("Import expiration failed");
    });
    const ids = await step.run("find-undispatched", async () => {
      const { data, error } = await adminClient()
        .from("import_jobs")
        .select("id")
        .eq("status", "queued")
        .is("published_at", null)
        .gt("expires_at", new Date().toISOString())
        .order("created_at")
        .limit(100);
      if (error) throw new Error("Outbox lookup failed");
      return data.map((j) => j.id as string);
    });
    for (const id of ids) await step.run("dispatch-" + id, () => dispatchJob(id));
    await step.run("purge-old-job-metadata", async () => {
      const cutoff = new Date(Date.now() - 7 * 86400000).toISOString();
      const { error } = await adminClient()
        .from("import_jobs")
        .delete()
        .in("status", ["completed", "failed"])
        .lt("created_at", cutoff);
      if (error) throw new Error("Job cleanup failed");
    });
    return { dispatched: ids.length };
  },
);
