import "server-only";
import { adminClient } from "./supabase/server";
import { inngest } from "@/inngest/client";
export async function dispatchJob(id: string) {
  await inngest.send({ id: "import-" + id, name: "builder/story.requested", data: { jobId: id } });
  const { error } = await adminClient()
    .from("import_jobs")
    .update({ published_at: new Date().toISOString() })
    .eq("id", id)
    .is("published_at", null);
  if (error) throw new Error("Could not acknowledge import dispatch");
}
