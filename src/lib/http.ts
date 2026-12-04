import "server-only";
import { NextResponse } from "next/server";
import { appUrl, authConfigured } from "./env";
import { sessionClient } from "./supabase/server";
export function sameOrigin(request: Request, expected = appUrl()) {
  return request.headers.get("origin") === expected;
}
export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}
export async function requireUser(request?: Request) {
  if (!authConfigured())
    return { error: json({ error: "GitHub sign-in is not configured yet." }, 503) } as const;
  if (request && !sameOrigin(request))
    return { error: json({ error: "Request origin is not allowed." }, 403) } as const;
  const supabase = await sessionClient(),
    {
      data: { user },
      error,
    } = await supabase.auth.getUser();
  if (error || !user) return { error: json({ error: "Sign in to continue." }, 401) } as const;
  return { user, supabase } as const;
}
