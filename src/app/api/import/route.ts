import { after } from "next/server";
import { requireUser, json } from "@/lib/http";
import { adminClient } from "@/lib/supabase/server";
import { expireImports, runImport } from "@/lib/jobs";
export const maxDuration = 300;
export async function POST(request: Request) {
  const auth = await requireUser(request);
  if (auth.error) return auth.error;
  try {
    await expireImports(auth.user.id);
    const { data, error } = await adminClient()
      .from("import_jobs")
      .select("id")
      .eq("user_id", auth.user.id)
      .eq("status", "queued")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw new Error("import_lookup_failed");
    if (data) after(() => runImport(data.id, auth.user.id));
    return json({ accepted: Boolean(data) }, 202);
  } catch {
    console.error("Could not resume story import");
    return json({ error: "Could not start your story. Please try again." }, 503);
  }
}
