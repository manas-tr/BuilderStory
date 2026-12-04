import { notFound } from "next/navigation";
import Link from "next/link";
import { z } from "zod";
import { publicStory } from "@/lib/public-story";
import { backendConfigured } from "@/lib/env";
import { Poster } from "@/components/poster";
import { Brand } from "@/components/brand";
export const dynamic = "force-dynamic";
export const metadata = { title: "A Builder Story", robots: { index: false, follow: false } };
export default async function SharedStory({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!z.string().uuid().safeParse(slug).success || !backendConfigured()) notFound();
  const story = await publicStory(slug);
  if (!story) notFound();
  return (
    <>
      <header className="site-header">
        <Brand />
        <a className="button button-small button-lime" href="/auth/login">
          Make my story
        </a>
      </header>
      <main id="main" className="shared-page">
        <p className="shared-label">{story.person.name}’s year in building.</p>
        <Poster story={story} />
        <a className="button button-outline" href="/auth/login">
          Find your own story
        </a>
      </main>
    </>
  );
}
