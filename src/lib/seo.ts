import type { Metadata } from "next";
export function siteOrigin() {
  return (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
}
export function indexable() {
  return (
    process.env.VERCEL_ENV === "production" && Boolean(process.env.APP_URL?.startsWith("https://"))
  );
}
export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: "website",
      siteName: "Builder Story",
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: "Builder Story: your GitHub year, beautifully told",
        },
      ],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image"] },
  };
}
export function safeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
