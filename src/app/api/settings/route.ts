import { randomUUID } from "node:crypto";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { requireUser, json } from "@/lib/http";
import { adminClient } from "@/lib/supabase/server";
const schema = z
  .object({ published: z.boolean().optional(), matchingEnabled: z.boolean().optional() })
  .strict()
  .refine((v) => v.published !== undefined || v.matchingEnabled !== undefined);
export async function PATCH(request: Request) {
  const auth = await requireUser(request);
  if (auth.error) return auth.error;
  if (Number(request.headers.get("content-length") ?? 0) > 1024)
    return json({ error: "Request too large." }, 413);
  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success) return json({ error: "Invalid preference." }, 400);
  const db = adminClient(),
    { data: profile, error } = await db
      .from("profiles")
      .select("public_slug,story")
      .eq("user_id", auth.user.id)
      .maybeSingle();
  if (error) return json({ error: "Could not load your preferences." }, 503);
  if (!profile?.story) return json({ error: "Wait for your story to finish first." }, 409);
  if (body.data.matchingEnabled && profile.story.sparse)
    return json({ error: "More public work is needed for a meaningful match." }, 422);
  const changes: Record<string, unknown> = {};
  if (body.data.published !== undefined)
    changes.public_slug = body.data.published ? (profile.public_slug ?? randomUUID()) : null;
  if (body.data.matchingEnabled !== undefined) changes.matching_enabled = body.data.matchingEnabled;
  const { data: saved, error: saveError } = await db
    .from("profiles")
    .update(changes)
    .eq("user_id", auth.user.id)
    .select("matching_enabled,public_slug")
    .single();
  if (saveError) return json({ error: "Could not save your preferences." }, 503);
  if (profile.public_slug) revalidateTag("story:" + profile.public_slug, { expire: 0 });
  return json({ matchingEnabled: saved.matching_enabled, publicSlug: saved.public_slug });
}
