/**
 * Single source of truth for the product's name and address.
 * To rebrand again, change it here (and the manifest/icons). Internal storage identifiers (IndexedDB name,
 * localStorage keys, service-worker cache prefix) intentionally keep their original "jostrong" prefix so existing installs keep their data.
 */
export const BRAND = {
  name: "Balanced Body",
  shortName: "BalancedBody", // home-screen label (≈12 characters max)
  domain: "balancedbody.fit",
  tagline: "A little stronger, every day.",
  description: "A little stronger, every day. Your private home strength and wellness companion.",
} as const;

/** Public site URL: set NEXT_PUBLIC_SITE_URL in Vercel; falls back to the production domain. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || `https://${BRAND.domain}`;
