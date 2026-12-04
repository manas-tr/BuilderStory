import type { Metadata, Viewport } from "next";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import { indexable, siteOrigin } from "@/lib/seo";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  applicationName: "Builder Story",
  title: {
    default: "Builder Story: Your GitHub Wrapped & Builder Twin",
    template: "%s | Builder Story",
  },
  description:
    "Turn your public GitHub activity into a personal Builder Story. Get beautiful year-in-review cards, discover your project obsessions, and find your builder twin.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Builder Story",
    title: "Your work has a story. Find yours.",
    description:
      "Your projects. Your obsessions. Your builder twin. Connect GitHub to see your year differently.",
    url: "/",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "You built a lot. Make it a story.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Your work has a story. Find yours.",
    description: "Turn your public GitHub work into a Builder Story and find your builder twin.",
    images: ["/opengraph-image"],
  },
  robots: { index: indexable(), follow: indexable() },
  category: "technology",
};
export const viewport: Viewport = { themeColor: "#0b0c0b", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
