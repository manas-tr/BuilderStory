"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Brand } from "./brand";
import { Studio } from "./studio";
import { storySchema, type Story } from "@/lib/story/types";
type Snapshot = {
  story: Story | null;
  matchingEnabled: boolean;
  publicSlug: string | null;
  job: { status: string; expires_at: string } | null;
};
export function StudioLoader() {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null),
    [error, setError] = useState(""),
    [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    let count = 0;
    async function poll() {
      if (controller.signal.aborted) return;
      try {
        if (count === 0 || count % 4 === 0) {
          const resume = await fetch("/api/import", { method: "POST", signal: controller.signal });
          if (!resume.ok) throw new Error("Could not start your story. Please try again.");
        }
        const r = await fetch("/api/me", { signal: controller.signal });
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "Could not load your story.");
        if (controller.signal.aborted) return;
        if (data.story) data.story = storySchema.parse(data.story);
        setSnapshot(data);
        if (data.story) return;
        if (
          data.job?.status === "failed" ||
          (data.job && Date.parse(data.job.expires_at) < Date.now())
        ) {
          setError("This import could not finish. Reconnect GitHub to give it another try.");
          return;
        }
        if (!data.job) {
          setError("Connect GitHub to start your story.");
          return;
        }
        count++;
        if (count >= 80) {
          setError("Your import is taking longer than usual. You can return to this page later.");
          return;
        }
        timer = setTimeout(poll, Math.min(3000 + count * 500, 15000));
      } catch (e) {
        if (!controller.signal.aborted)
          setError(e instanceof Error ? e.message : "Could not load your story.");
      }
    }
    setError("");
    void poll();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [attempt]);
  if (snapshot?.story)
    return (
      <Studio
        story={snapshot.story}
        initialMatching={snapshot.matchingEnabled}
        initialSlug={snapshot.publicSlug}
      />
    );
  return (
    <>
      <header className="site-header">
        <Brand />
      </header>
      <main id="main" className="message-page">
        <span className="eyebrow">GATHERING YOUR CHAPTERS</span>
        <h1>{error ? "A small plot twist." : "There’s a story\nin your work."}</h1>
        {error ? (
          <>
            <p role="alert">{error}</p>
            <div className="hero-actions">
              <a className="button button-lime" href="/auth/login">
                Reconnect GitHub
              </a>
              <button className="text-button" onClick={() => setAttempt((a) => a + 1)}>
                Check again
              </button>
            </div>
          </>
        ) : (
          <>
            <p>
              We’re looking through your public projects and the things you kept coming back to. You
              can leave this page and return when you’re ready.
            </p>
            <div
              className="loading-track"
              role="progressbar"
              aria-label="Generating your Builder Story"
            >
              <span />
            </div>
            <p role="status">
              {snapshot?.job?.status === "running"
                ? "Finding the recurring characters…"
                : "Your story is in the queue…"}
            </p>
          </>
        )}
      </main>
    </>
  );
}
