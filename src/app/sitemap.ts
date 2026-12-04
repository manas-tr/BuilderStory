import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/seo";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/github-wrapped", "/github-twin", "/privacy"].map((path) => ({
    url: siteOrigin() + path,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
