import "server-only";
import { adminClient } from "./supabase/server";
import { openToken } from "./crypto";
import { githubMonth } from "./github";
import { buildStory, monthWindows } from "./story/engine";
import { storySchema, type MonthSnapshot } from "./story/types";

export async function expireImports(userId?: string) {
  const db = adminClient();
  let query = db
    .from("import_jobs")
    .update({
      status: "failed",
      error_code: "expired",
      token_ciphertext: null,
      finished_at: new Date().toISOString(),
    })
    .in("status", ["queued", "running"])
    .lt("expires_at", new Date().toISOString());
  if (userId) query = query.eq("user_id", userId);
  const { error } = await query;
  if (error) throw new Error("import_cleanup_failed");
}

// A conditional database update elects exactly one worker across Vercel instances.
export async function runImport(id: string, userId: string) {
  const db = adminClient();
  const now = Date.now();
  const { data: job, error: claimError } = await db
    .from("import_jobs")
    .update({
      status: "running",
      published_at: new Date(now).toISOString(),
      expires_at: new Date(now + 300000).toISOString(),
    })
    .eq("id", id)
    .eq("user_id", userId)
    .eq("status", "queued")
    .gt("expires_at", new Date(now).toISOString())
    .select("id,user_id,year,token_ciphertext")
    .maybeSingle();
  if (claimError) throw new Error("import_claim_failed");
  if (!job) return;
  try {
    if (!job.token_ciphertext) throw new Error("missing_import_token");
    const { data: profile, error } = await db
      .from("profiles")
      .select("github_id,login,display_name,avatar_url,location")
      .eq("user_id", userId)
      .single();
    if (error || !profile) throw new Error("profile_removed");
    const person = {
      id: profile.github_id,
      login: profile.login,
      name: profile.display_name,
      avatarUrl: profile.avatar_url,
      location: profile.location,
    };
    const token = openToken(job.token_ciphertext, userId);
    const asOf = new Date().toISOString();
    const signal = AbortSignal.timeout(240000);
    const months: MonthSnapshot[] = [];
    for (const window of monthWindows(job.year, new Date(asOf))) {
      signal.throwIfAborted();
      months.push(
        await githubMonth(token, person.login, window.month, window.from, window.to, signal),
      );
    }
    const story = storySchema.parse(buildStory(person, months, job.year, asOf));
    const { data: saved, error: saveError } = await db.rpc("complete_import", {
      p_job_id: id,
      p_story: story,
    });
    if (saveError) throw new Error("story_persist_failed");
    if (!saved) throw new Error("import_expired_or_removed");
  } catch {
    const { error } = await db
      .from("import_jobs")
      .update({
        status: "failed",
        error_code: "import_failed",
        token_ciphertext: null,
        finished_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("user_id", userId)
      .eq("status", "running");
    console.error("Story import failed", { jobId: id });
    if (error) throw new Error("import_failure_cleanup_failed");
  }
}
