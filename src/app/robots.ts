import type { MetadataRoute } from "next";
import { indexable, siteOrigin } from "@/lib/seo";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: indexable()
      ? {
          userAgent: "*",
          allow: ["/", "/github-wrapped", "/github-twin"],
          disallow: ["/api/", "/auth/", "/studio", "/connect", "/demo", "/s/"],
        }
      : { userAgent: "*", disallow: "/" },
    sitemap: siteOrigin() + "/sitemap.xml",
  };
}
