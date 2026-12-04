import { afterEach, describe, it, expect } from "vitest";
import { xDraftUrl } from "@/lib/share";
import { indexable, pageMetadata, safeJsonLd } from "@/lib/seo";
const previous = { env: process.env.VERCEL_ENV, url: process.env.APP_URL };
afterEach(() => {
  if (previous.env) process.env.VERCEL_ENV = previous.env;
  else delete process.env.VERCEL_ENV;
  if (previous.url) process.env.APP_URL = previous.url;
  else delete process.env.APP_URL;
});
describe("sharing and search safeguards", () => {
  it("opens a draft with encoded text rather than posting through an API", () => {
    const u = new URL(
      xDraftUrl({
        headline: "Tools & more.\nBuilt together.",
        year: 2026,
        url: "https://example.test/s/id?x=1",
        demo: false,
      }),
    );
    expect(u.origin + u.pathname).toBe("https://x.com/intent/post");
    expect(u.searchParams.get("url")).toBe("https://example.test/s/id?x=1");
    expect(u.searchParams.get("text")).toContain("Tools & more. Built together.");
  });
  it("does not present a demo as the visitor's real story", () =>
    expect(
      new URL(
        xDraftUrl({
          headline: "Fake achievements",
          year: 2026,
          url: "https://example.test",
          demo: true,
        }),
      ).searchParams.get("text"),
    ).toContain("preview"));
  it("prevents preview domains from being indexed", () => {
    process.env.APP_URL = "https://preview.vercel.app";
    process.env.VERCEL_ENV = "preview";
    expect(indexable()).toBe(false);
    process.env.VERCEL_ENV = "production";
    expect(indexable()).toBe(true);
  });
  it("escapes script-breakout characters in structured data", () => {
    const value = safeJsonLd({ name: "</script><img src=x>" });
    expect(value).not.toContain("<");
    expect(JSON.parse(value).name).toBe("</script><img src=x>");
  });
  it("gives content pages distinct canonical URLs and large social cards", () => {
    const m = pageMetadata("Test", "A description", "/github-wrapped");
    expect(m.alternates?.canonical).toBe("/github-wrapped");
    expect(m.twitter).toMatchObject({ card: "summary_large_image" });
  });
});
