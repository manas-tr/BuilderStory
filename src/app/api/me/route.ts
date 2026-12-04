import { requireUser, json } from "@/lib/http";
import { adminClient } from "@/lib/supabase/server";
export async function GET() {
  const auth = await requireUser();
  if (auth.error) return auth.error;
  const db = adminClient(),
    [profile, job] = await Promise.all([
      db
        .from("profiles")
        .select("story,matching_enabled,public_slug")
        .eq("user_id", auth.user.id)
        .maybeSingle(),
      db
        .from("import_jobs")
        .select("status,error_code,created_at,expires_at")
        .eq("user_id", auth.user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);
  if (profile.error || job.error)
    return json({ error: "Your story could not be loaded. Please try again." }, 503);
  return json({
    story: profile.data?.story ?? null,
    matchingEnabled: profile.data?.matching_enabled ?? false,
    publicSlug: profile.data?.public_slug ?? null,
    job: job.data,
  });
}
