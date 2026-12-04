import Link from "next/link";
import { safeJsonLd, siteOrigin } from "@/lib/seo";
import { Github } from "@/components/github-icon";
import { Play, ShieldCheck, Asterisk, Layers, ScanFace, GitBranch } from "lucide-react";
import { Brand } from "@/components/brand";
import { Poster } from "@/components/poster";
import { demoStory, demoTwin } from "@/lib/demo";
export default function Home() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Builder Story",
    url: siteOrigin(),
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Web",
    description:
      "A public GitHub year in review with shareable story cards and opt-in builder twin matching.",
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      <header className="site-header">
        <Brand />
        <nav aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>
          <Link href="/demo">The preview</Link>
        </nav>
        <a className="button button-small button-outline" href="/auth/login">
          <Github size={16} />
          Connect GitHub
        </a>
      </header>
      <main id="main">
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="edition-dot" />
              THE 2026 EDITION
            </span>
            <h1>
              You built a lot.
              <br />
              Make it
              <br />
              <span className="lime">a story.</span>
              <Asterisk className="hero-asterisk" strokeWidth={1.2} />
            </h1>
            <p>
              The side projects. The rabbit holes. The thing you couldn’t stop building.
              <br className="desktop-break" /> Your year deserves more than green squares.
            </p>
            <div className="hero-actions">
              <a className="button button-lime" href="/auth/login">
                <Github size={19} />
                Get my Builder Story
              </a>
              <Link className="text-button" href="/demo">
                <Play size={15} fill="currentColor" />
                Try the preview
              </Link>
            </div>
            <p className="hero-footnote">
              <ShieldCheck size={14} />
              Public work only. Yours to share.
            </p>
          </div>
          <div className="hero-art">
            <div className="hero-orbit" />
            <div className="hero-card-back">
              <Poster story={demoStory} kind="twin" twin={demoTwin} palette="ultraviolet" demo />
            </div>
            <div className="hero-card-front">
              <Poster story={demoStory} demo />
            </div>
            <span className="hero-art-label">YOUR WORK. MAIN CHARACTER ENERGY.</span>
            <span className="demo-caption">Illustrated with fictional profiles</span>
          </div>
        </section>
        <section className="manifesto-strip" aria-label="Made for builders">
          <span>SIDE PROJECTS</span>
          <Asterisk />
          <span>BIG OBSESSIONS</span>
          <Asterisk />
          <span>YOUR PEOPLE</span>
          <Asterisk />
          <span>ALL YOU</span>
        </section>
        <section className="story-section" id="how-it-works">
          <div className="section-heading">
            <span className="eyebrow">A LITTLE REFLECTION. A LITTLE CONNECTION.</span>
            <h2>
              Your work has a personality.
              <br />
              <span>Let’s bring it out.</span>
            </h2>
          </div>
          <div className="steps">
            <article>
              <GitBranch />
              <h3>Connect your GitHub.</h3>
              <p>
                We look at your public projects and contributions. No archives, questionnaires, or
                private code.
              </p>
            </article>
            <article>
              <Layers />
              <h3>Meet your Builder Story.</h3>
              <p>
                A personal cover, your recurring obsessions, and a year that finally feels like
                yours.
              </p>
            </article>
            <article>
              <ScanFace />
              <h3>Find your kind of builder.</h3>
              <p>
                Opt in to meet someone with shared project interests. A real person, with a reason
                you match.
              </p>
            </article>
          </div>
        </section>
        <section className="feature-section">
          <div className="feature-preview">
            <Poster story={demoStory} kind="twin" twin={demoTwin} palette="daydream" demo />
          </div>
          <div className="feature-copy">
            <span className="eyebrow">SOMEWHERE, SOMEONE BUILDS LIKE YOU</span>
            <h2>
              Your next
              <br />
              “wait, <em>same</em>”<br />
              starts here.
            </h2>
            <p>
              Someone else is deep in your oddly specific rabbit hole. Builder twins connect through
              the things they actually work on.
            </p>
            <Link className="button button-white" href="/demo?card=twin">
              Meet the twin card
            </Link>
            <span className="muted small">Matching is always opt-in.</span>
          </div>
        </section>
        <section className="closing">
          <Asterisk />
          <h2>
            You did the building.
            <br />
            <span className="lime">Let’s tell the story.</span>
          </h2>
          <a className="button button-lime" href="/auth/login">
            <Github size={19} />
            Get my Builder Story
          </a>
        </section>
      </main>
      <footer className="site-footer">
        <Brand />
        <span>Made for the beautifully curious.</span>
        <nav className="footer-links" aria-label="Explore">
          <Link href="/github-wrapped">GitHub Wrapped</Link>
          <Link href="/github-twin">Builder twins</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
      </footer>
    </>
  );
}
