import { timingSafeEqual } from "node:crypto";
import { expireImports } from "@/lib/jobs";
import { adminClient } from "@/lib/supabase/server";
import { json } from "@/lib/http";
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const actual = Buffer.from(request.headers.get("authorization") || "");
  const expected = Buffer.from("Bearer " + secret);
  if (!secret || actual.length !== expected.length || !timingSafeEqual(actual, expected))
    return json({ error: "Unauthorized" }, 401);
  try {
    await expireImports();
    const { error } = await adminClient()
      .from("import_jobs")
      .delete()
      .in("status", ["failed", "completed"])
      .lt("created_at", new Date(Date.now() - 7 * 86400000).toISOString());
    if (error) throw new Error("purge_failed");
    return json({ ok: true });
  } catch {
    console.error("Import cleanup failed");
    return json({ error: "Cleanup failed" }, 503);
  }
}
