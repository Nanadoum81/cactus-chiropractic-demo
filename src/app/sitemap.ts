import type { MetadataRoute } from "next";
import { siteUrl } from "@/data/business";

const routes = ["", "/care", "/new-patients", "/about", "/reviews", "/request-appointment"];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return routes.map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: now,
    changeFrequency: "monthly",
    // The homepage and the appointment request are the two pages that matter
    // for search; the rest support them.
    priority: path === "" ? 1 : path === "/request-appointment" ? 0.9 : 0.7,
  }));
}
