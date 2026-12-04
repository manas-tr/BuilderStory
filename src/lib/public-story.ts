import "server-only";
import { unstable_cache } from "next/cache";
import { adminClient } from "./supabase/server";
import { storySchema } from "./story/types";
export function publicStory(slug: string) {
  return unstable_cache(
    async () => {
      const { data, error } = await adminClient()
        .from("profiles")
        .select("story")
        .eq("public_slug", slug)
        .maybeSingle();
      if (error) throw new Error("Story lookup failed");
      if (!data?.story) return null;
      return storySchema.parse(data.story);
    },
    ["public-story-v1", slug],
    { revalidate: 300, tags: ["story:" + slug] },
  )();
}
