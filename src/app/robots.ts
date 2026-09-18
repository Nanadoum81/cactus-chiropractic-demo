import type { MetadataRoute } from "next";
import { siteUrl } from "@/data/business";
import { siteMode } from "@/lib/mode";

/**
 * The demonstration build must not be indexed.
 *
 * This site describes a real practice at a real address. If a Blair-hosted
 * demo were allowed into search results it would compete with — and could be
 * mistaken for — Cactus Chiropractic's own presence, which is the opposite of
 * the point. So demo builds are disallowed outright, and the correct local-SEO
 * configuration below switches on with SITE_MODE=production at launch.
 */
export default function robots(): MetadataRoute.Robots {
  if (siteMode() !== "production") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Nothing under /api is a page, and crawling the request endpoint is
      // only ever noise.
      disallow: "/api/",
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
