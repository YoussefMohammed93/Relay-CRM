import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

/**
 * The workspace itself is behind the sign-in, so only the way in is open to a
 * crawler. The per-page robots tags repeat this for the pages that would be
 * reached by a direct link.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/login"],
        disallow: ["/", "/api/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
