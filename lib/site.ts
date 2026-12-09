import type { Metadata } from "next";

export const SITE_NAME = "Relay";
export const SITE_DESCRIPTION =
  "A sales workspace for companies, contacts, deals and pipeline, with an inbox that keeps the next step in view.";

/**
 * The public origin, in one place. Canonical links, Open Graph URLs, robots.txt
 * and the sitemap all read it from here, so pointing a custom domain at the
 * deployment is one environment variable and no code.
 */
export const SITE_URL = resolveSiteUrl();

function resolveSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      console.warn(`[site] NEXT_PUBLIC_SITE_URL is not a URL, falling back to the deployment: ${configured}`);
    }
  }
  // The Vercel URL the site lives at until a custom domain is set.
  return "https://relay-crm-eta.vercel.app";
}

export const SITE_TITLE = `${SITE_NAME} · Sales workspace`;

/**
 * Metadata for one page: its title (the root layout adds " · Relay"), the
 * canonical URL, and robots. Everything behind the sign-in is private, so the
 * default is noindex; only the sign-in page asks to be indexed.
 */
export function pageMetadata(options: {
  title: string;
  description?: string;
  /** The public path of the page. Left out where the URL carries a record id. */
  path?: string;
  index?: boolean;
}): Metadata {
  const index = options.index ?? false;
  // The title template fills in `title` only, so the shared card gets the same
  // words spelled out: a link to one page should not preview as the site.
  const sharedTitle = `${options.title} · ${SITE_NAME}`;
  return {
    title: options.title,
    description: options.description,
    ...(options.path ? { alternates: { canonical: options.path } } : {}),
    openGraph: {
      title: sharedTitle,
      description: options.description,
      ...(options.path ? { url: options.path } : {}),
    },
    twitter: { card: "summary_large_image", title: sharedTitle, description: options.description },
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
  };
}
