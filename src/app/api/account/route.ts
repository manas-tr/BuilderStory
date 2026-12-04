import { revalidateTag } from "next/cache";
import { requireUser, json } from "@/lib/http";
import { adminClient } from "@/lib/supabase/server";
export async function DELETE(request: Request) {
  const auth = await requireUser(request);
  if (auth.error) return auth.error;
  const db = adminClient(),
    { data, error } = await db
      .from("profiles")
      .select("public_slug")
      .eq("user_id", auth.user.id)
      .maybeSingle();
  if (error) return json({ error: "Could not load your account." }, 503);
  const { error: deleteError } = await db.auth.admin.deleteUser(auth.user.id);
  if (deleteError) return json({ error: "Could not delete your account. Please try again." }, 503);
  if (data?.public_slug) revalidateTag("story:" + data.public_slug, { expire: 0 });
  await auth.supabase.auth.signOut();
  return json({ deleted: true });
}
