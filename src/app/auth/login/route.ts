import { NextResponse } from "next/server";
import { backendConfigured, appUrl } from "@/lib/env";
import { sessionClient } from "@/lib/supabase/server";
export async function GET(request: Request) {
  if (!backendConfigured())
    return NextResponse.redirect(new URL("/connect?error=unavailable", request.url));
  const supabase = await sessionClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "github",
    options: { redirectTo: appUrl() + "/auth/callback", scopes: "read:user user:email" },
  });
  if (error || !data.url) return NextResponse.redirect(new URL("/connect?error=oauth", appUrl()));
  return NextResponse.redirect(data.url);
}
