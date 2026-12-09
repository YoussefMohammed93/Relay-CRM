import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

/** One page is public: the sign-in screen. Everything else needs a session. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/login`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
