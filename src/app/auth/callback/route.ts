import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { appUrl, backendConfigured } from "@/lib/env";
import { sessionClient, adminClient } from "@/lib/supabase/server";
import { githubPerson } from "@/lib/github";
import { sealToken } from "@/lib/crypto";
import { dispatchJob } from "@/lib/jobs";
export const maxDuration = 30;
export async function GET(request: Request) {
  const destination = backendConfigured() ? appUrl() : new URL(request.url).origin;
  const fail = () => NextResponse.redirect(new URL("/connect?error=oauth", destination));
  const code = new URL(request.url).searchParams.get("code");
  if (!code || !backendConfigured()) return fail();
  const supabase = await sessionClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user || !data.session?.provider_token) return fail();
  const providerToken = data.session.provider_token;
  const { error: sessionError } = await supabase.auth.setSession({
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
  });
  if (sessionError) {
    await supabase.auth.signOut();
    return fail();
  }
  try {
    const db = adminClient();
    const { data: existing, error: readError } = await db
      .from("profiles")
      .select("generated_at,story_year")
      .eq("user_id", data.user.id)
      .maybeSingle();
    if (readError) throw new Error("profile_lookup_failed");
    if (
      existing?.generated_at &&
      existing.story_year === new Date().getUTCFullYear() &&
      Date.now() - Date.parse(existing.generated_at) < 86400000
    )
      return NextResponse.redirect(new URL("/studio", destination));
    const person = await githubPerson(providerToken),
      jobId = randomUUID();
    const { data: queuedId, error: queueError } = await db.rpc("enqueue_import", {
      p_user_id: data.user.id,
      p_job_id: jobId,
      p_year: new Date().getUTCFullYear(),
      p_token: sealToken(providerToken, data.user.id),
      p_person: person,
    });
    if (queueError || !queuedId) throw new Error("import_enqueue_failed");
    try {
      await dispatchJob(queuedId);
    } catch {
      console.warn("Import dispatch deferred to outbox recovery", { jobId: queuedId });
    }
    return NextResponse.redirect(new URL("/studio", destination));
  } catch {
    console.error("GitHub callback could not create story import");
    return fail();
  }
}
