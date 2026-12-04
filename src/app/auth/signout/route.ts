import { NextResponse } from "next/server";
import { requireUser } from "@/lib/http";
import { appUrl } from "@/lib/env";
export async function POST(request: Request) {
  const auth = await requireUser(request);
  if (auth.error) return auth.error;
  await auth.supabase.auth.signOut();
  return NextResponse.redirect(new URL("/", appUrl()), 303);
}
