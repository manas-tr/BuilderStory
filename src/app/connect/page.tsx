export const metadata = {
  title: "Connect GitHub",
  robots: { index: false, follow: false },
  alternates: { canonical: "/connect" },
};
import Link from "next/link";
import { Github } from "@/components/github-icon";

import { Brand } from "@/components/brand";
export default async function Connect({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <>
      <header className="site-header">
        <Brand />
      </header>
      <main id="main" className="message-page">
        <Github size={38} />
        <h1>{error === "unavailable" ? "A preview of what’s next." : "Let’s try that again."}</h1>
        <p>
          {error === "unavailable"
            ? "GitHub connection is not available in this preview yet. You can explore every card in the demo."
            : "We couldn’t complete your GitHub connection. Your existing story is safe. Please reconnect to continue."}
        </p>
        <div className="hero-actions">
          <a
            className="button button-lime"
            href={error === "unavailable" ? "/demo" : "/auth/login"}
          >
            {error === "unavailable" ? "Explore the preview" : "Reconnect GitHub"}
          </a>
          <Link className="text-button" href="/">
            Back home
          </Link>
        </div>
      </main>
    </>
  );
}
