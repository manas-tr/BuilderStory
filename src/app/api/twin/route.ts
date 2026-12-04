import { requireUser, json } from "@/lib/http";
import { adminClient } from "@/lib/supabase/server";
import { storySchema } from "@/lib/story/types";
import { findTwin } from "@/lib/story/matching";
export async function GET() {
  const auth = await requireUser();
  if (auth.error) return auth.error;
  const db = adminClient(),
    { data: profile, error } = await db
      .from("profiles")
      .select("story,matching_enabled")
      .eq("user_id", auth.user.id)
      .maybeSingle();
  if (error) return json({ error: "Could not load matching preferences." }, 503);
  if (!profile?.matching_enabled || !profile.story) return json({ twin: null });
  const { data, error: matchError } = await db.rpc("match_candidates", { p_user_id: auth.user.id });
  if (matchError) return json({ error: "Matching is temporarily unavailable." }, 503);
  const candidates = (data ?? []).map(
    (p: {
      github_id: string;
      login: string;
      display_name: string;
      avatar_url: string;
      location: string | null;
      topics: string[];
      languages: string[];
    }) => ({
      person: {
        id: p.github_id,
        login: p.login,
        name: p.display_name,
        avatarUrl: p.avatar_url,
        location: p.location,
      },
      topics: p.topics,
      languages: p.languages,
    }),
  );
  return json({ twin: findTwin(storySchema.parse(profile.story), candidates) });
}
