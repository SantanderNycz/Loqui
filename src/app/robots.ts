import type { MetadataRoute } from "next";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Keep private, per-user areas out of the index.
      disallow: ["/api/", "/library", "/reader/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
