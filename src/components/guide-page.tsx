import Link from "next/link";
import { Brand } from "./brand";
import { Github } from "./github-icon";
import { safeJsonLd, siteOrigin } from "@/lib/seo";
type Guide = {
  eyebrow: string;
  title: string;
  intro: string;
  sections: Array<{ title: string; body: string }>;
  faq: Array<{ question: string; answer: string }>;
  related: { href: string; label: string };
  path: string;
};
export function GuidePage({ guide }: { guide: Guide }) {
  const structured = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": siteOrigin() + guide.path,
        name: guide.title,
        description: guide.intro,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Builder Story", item: siteOrigin() },
          {
            "@type": "ListItem",
            position: 2,
            name: guide.eyebrow,
            item: siteOrigin() + guide.path,
          },
        ],
      },
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(structured) }}
      />
      <header className="site-header">
        <Brand />
        <Link className="button button-small button-outline" href="/demo">
          Try the preview
        </Link>
      </header>
      <main id="main" className="prose-page guide-page">
        <span className="eyebrow">{guide.eyebrow}</span>
        <h1>{guide.title}</h1>
        <p className="guide-intro">{guide.intro}</p>
        <a className="button button-lime" href="/auth/login">
          <Github size={18} />
          Get my Builder Story
        </a>
        {guide.sections.map((s) => (
          <section key={s.title}>
            <h2>{s.title}</h2>
            <p>{s.body}</p>
          </section>
        ))}
        <h2>Questions, answered.</h2>
        {guide.faq.map((f) => (
          <details className="guide-faq" key={f.question}>
            <summary>{f.question}</summary>
            <p>{f.answer}</p>
          </details>
        ))}
        <div className="guide-related">
          <Link href={guide.related.href}>{guide.related.label}</Link>
          <Link href="/privacy">How we handle your data</Link>
        </div>
      </main>
    </>
  );
}
