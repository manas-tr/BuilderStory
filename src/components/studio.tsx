"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Github } from "@/components/github-icon";
import {
  Download,
  Check,
  Link2,
  LoaderCircle,
  Palette as PaletteIcon,
  BookOpen,
  Layers,
  Users,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LogOut,
  Info,
} from "lucide-react";
import { Brand } from "./brand";
import { Poster } from "./poster";
import { ExportPreview } from "./export-preview";
import { xDraftUrl } from "@/lib/share";
import type { CardKind, Palette, Story, Twin } from "@/lib/story/types";
const cards: Array<{ id: CardKind; label: string; description: string; icon: typeof BookOpen }> = [
  { id: "story", label: "Your story", description: "The main character moment.", icon: BookOpen },
  {
    id: "obsessions",
    label: "Your obsessions",
    description: "The projects you returned to.",
    icon: Layers,
  },
  {
    id: "twin",
    label: "Your builder twin",
    description: "Someone on your wavelength.",
    icon: Users,
  },
];
export function Studio({
  story,
  twin: initialTwin = null,
  demo = false,
  initialCard = "story",
  initialMatching = false,
  initialSlug = null,
}: {
  story: Story;
  twin?: Twin | null;
  demo?: boolean;
  initialCard?: CardKind;
  initialMatching?: boolean;
  initialSlug?: string | null;
}) {
  const [card, setCard] = useState<CardKind>(initialCard),
    [palette, setPalette] = useState<Palette>("acid-green");
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [matching, setMatching] = useState(initialMatching),
    [slug, setSlug] = useState(initialSlug),
    [twin, setTwin] = useState(initialTwin);
  const [exportImage, setExportImage] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const poster = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (demo || !matching) return;
    const c = new AbortController();
    fetch("/api/twin", { signal: c.signal })
      .then((r) => r.json())
      .then((d) => {
        if (!c.signal.aborted && d.twin) setTwin(d.twin);
      })
      .catch(() => {});
    return () => c.abort();
  }, [demo, matching]);
  async function download() {
    if (!poster.current || busy) return;
    setBusy(true);
    setMessage("");
    try {
      await document.fonts.ready;
      const { toPng } = await import("html-to-image");
      const node = poster.current;
      const data = await toPng(node, {
        pixelRatio: 1,
        canvasWidth: 1080,
        canvasHeight: 1350,
        cacheBust: false,
        backgroundColor: "#0a0b0a",
        skipAutoScale: true,
      });
      setExportImage(data);
      setMessage("Your card is ready. Save the image to share it.");
    } catch {
      setMessage("The image could not be exported. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function updateSetting(body: Record<string, boolean>) {
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not save your choice.");
      setMatching(d.matchingEnabled);
      setSlug(d.publicSlug);
      if (!d.matchingEnabled) setTwin(null);
      setMessage("Your choice is saved.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not save. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function share() {
    if (demo) {
      setMessage("This is a fictional example. Connect GitHub to share your own story.");
      return;
    }
    if (!slug) {
      setMessage("Turn on your public story link below before sharing.");
      return;
    }
    try {
      await navigator.clipboard.writeText(window.location.origin + "/s/" + slug);
      setMessage("Story link copied.");
    } catch {
      setMessage("Your link: " + window.location.origin + "/s/" + slug);
    }
  }
  const index = cards.findIndex((c) => c.id === card);
  return (
    <>
      <header className="studio-header">
        <Brand />
        <span className="studio-heading">{demo ? "THE PREVIEW" : "YOUR STORY STUDIO"}</span>
        {demo ? (
          <a href="/auth/login" className="button button-small button-lime">
            <Github size={16} />
            Make mine
          </a>
        ) : (
          <form action="/auth/signout" method="post">
            <button className="icon-button" aria-label="Sign out">
              <LogOut size={19} />
            </button>
          </form>
        )}
      </header>
      <main id="main" className="studio-layout">
        <aside className="studio-sidebar">
          <Link href="/" className="back-link">
            <ChevronLeft size={15} />
            Back to the beginning
          </Link>
          <div className="studio-intro">
            <span className="eyebrow">{story.year} / YOUR EDITION</span>
            <h1>
              A little more
              <br />
              <span className="lime">you.</span>
            </h1>
            <p>Your work, beautifully put.</p>
          </div>
          <div className="card-tabs" role="tablist" aria-label="Story cards">
            {cards.map(({ id, label, description, icon: Icon }) => (
              <button
                key={id}
                role="tab"
                id={"tab-" + id}
                aria-selected={card === id}
                tabIndex={card === id ? 0 : -1}
                onKeyDown={(e) => {
                  const position = cards.findIndex((c) => c.id === id);
                  const next =
                    e.key === "ArrowRight" || e.key === "ArrowDown"
                      ? (position + 1) % cards.length
                      : e.key === "ArrowLeft" || e.key === "ArrowUp"
                        ? (position + cards.length - 1) % cards.length
                        : e.key === "Home"
                          ? 0
                          : e.key === "End"
                            ? cards.length - 1
                            : null;
                  if (next !== null) {
                    e.preventDefault();
                    setCard(cards[next].id);
                    document.getElementById("tab-" + cards[next].id)?.focus();
                  }
                }}
                aria-controls="poster-panel"
                className={"card-tab " + (card === id ? "selected" : "")}
                disabled={busy}
                onClick={() => setCard(id)}
              >
                <Icon size={19} />
                <span>
                  <b>{label}</b>
                  <small>{description}</small>
                </span>
                <span className="tab-indicator" />
              </button>
            ))}
          </div>
          <div className="studio-note">
            <Info size={16} />
            <p>
              {demo
                ? "Meet Alex & Maya. Fictional builders, real preview. Your cards use your own GitHub work."
                : "Your story reflects public GitHub work. Headlines are playful interpretations, not career or personality assessments."}
            </p>
          </div>
        </aside>
        <section className="studio-canvas" aria-label="Card preview">
          <div className="canvas-top">
            <span>{cards[index].label}</span>
            <span>PORTRAIT · 4:5</span>
          </div>
          <div
            className="poster-stage"
            role="tabpanel"
            id="poster-panel"
            aria-labelledby={"tab-" + card}
          >
            <div ref={poster} className="export-card">
              <Poster story={story} kind={card} palette={palette} twin={twin} demo={demo} />
            </div>
          </div>
          <div className="canvas-nav">
            <button
              className="icon-button"
              aria-label="Previous card"
              disabled={busy}
              onClick={() => setCard(cards[(index + 2) % 3].id)}
            >
              <ChevronLeft size={18} />
            </button>
            <div className="pagination">
              {cards.map((c) => (
                <button
                  disabled={busy}
                  aria-label={"Show " + c.label.toLowerCase()}
                  aria-current={c.id === card ? "true" : undefined}
                  className={c.id === card ? "current" : ""}
                  key={c.id}
                  onClick={() => setCard(c.id)}
                />
              ))}
            </div>
            <button
              className="icon-button"
              aria-label="Next card"
              disabled={busy}
              onClick={() => setCard(cards[(index + 1) % 3].id)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </section>
        <aside className="studio-controls">
          <span className="eyebrow">MAKE IT YOURS</span>
          <h2>
            Good work.
            <br />
            Great cover.
          </h2>
          <p>A little color for your corner of the internet.</p>
          <fieldset className="palette-picker">
            <legend>
              <PaletteIcon size={16} />
              Color story
            </legend>
            {(
              [
                ["acid-green", "Acid green"],
                ["after-hours", "After hours"],
                ["daydream", "Daydream"],
                ["ultraviolet", "Ultraviolet"],
              ] as const
            ).map(([id, label]) => (
              <label key={id} className={palette === id ? "active" : ""}>
                <input
                  type="radio"
                  name="palette"
                  disabled={busy}
                  value={id}
                  checked={palette === id}
                  onChange={() => setPalette(id)}
                />
                <span className={"swatch swatch-" + id} />
                <span>{label}</span>
                {palette === id && <Check size={15} />}
              </label>
            ))}
          </fieldset>
          <button disabled={busy} className="button button-lime download-button" onClick={download}>
            {busy ? <LoaderCircle className="spin" size={18} /> : <Download size={18} />}Download
            card
          </button>
          <span className="export-note">PNG · 1080 × 1350 · made to share</span>
          <button className="button button-outline share-button" disabled={busy} onClick={share}>
            <Link2 size={17} />
            Copy story link
          </button>
          {!demo && (
            <div className="privacy-options">
              <label className="toggle-label">
                <span>
                  Public story link<small>Anyone with the link can view your story.</small>
                </span>
                <input
                  type="checkbox"
                  checked={Boolean(slug)}
                  disabled={busy}
                  onChange={(e) => updateSetting({ published: e.target.checked })}
                />
              </label>
              <label className="toggle-label">
                <span>
                  Find my builder twin
                  <small>
                    Share your profile and project interests with other opted-in builders.
                  </small>
                </span>
                <input
                  type="checkbox"
                  checked={matching}
                  disabled={busy || story.sparse}
                  onChange={(e) => updateSetting({ matchingEnabled: e.target.checked })}
                />
              </label>
            </div>
          )}
          {card === "twin" && twin && !demo && (
            <a
              className="twin-profile-link"
              href={"https://github.com/" + twin.person.login}
              target="_blank"
              rel="noopener noreferrer"
            >
              Meet {twin.person.name}
              <ExternalLink size={14} />
            </a>
          )}
          {card === "twin" && !twin && (
            <p className="empty-note">
              {matching
                ? "No strong match yet. Check back as more builders join."
                : "Opt in to discover builders who share your interests."}
            </p>
          )}
          <a
            className="x-draft-button"
            target="_blank"
            rel="noopener noreferrer"
            href={xDraftUrl({
              headline: story.headline,
              year: story.year,
              demo,
              url: origin + (slug ? "/s/" + slug : ""),
            })}
          >
            Draft a post on X<ExternalLink size={14} />
          </a>
          <p role="status" aria-live="polite" className="studio-message">
            {message}
          </p>
          <details className="source-details">
            <summary>What goes into this story?</summary>
            <p>
              Public commits and pull requests attributed by GitHub, grouped by month. Repository
              languages and topics describe the current project, not your time spent coding.
            </p>
            <p>
              Snapshot: {story.asOf.slice(0, 10)}.
              {story.partial ? " Some source results were capped; this is a partial view." : ""}
            </p>
            <p>No private source code. No invented milestones.</p>
          </details>
          <Link href="/privacy" className="privacy-link">
            Your data & privacy
          </Link>
        </aside>
      </main>
      {exportImage && (
        <ExportPreview
          image={exportImage}
          filename={"builder-story-" + story.year + "-" + card + ".png"}
          onClose={() => setExportImage(null)}
        />
      )}
    </>
  );
}
