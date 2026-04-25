// Heuristic: extract a clean, short tag from a URL's hostname.
//   accounts.spotify.com → "spotify"
//   www.linkedin.com     → "linkedin"
//   app.linear.app       → "linear"
//   mail.google.com      → "google"
//   shop.myshopify.com   → "myshopify"
//   co.uk + ccTLD cases  → strip the public suffix correctly

// A small static list of common multi-part public suffixes.
// We don't bundle the full Mozilla PSL — too heavy for an MV3 extension.
// Picked the suffixes that meaningfully appear in real-world signups.
const MULTI_PART_SUFFIXES = new Set([
  "co.uk",
  "co.jp",
  "co.kr",
  "co.in",
  "co.nz",
  "co.za",
  "com.au",
  "com.br",
  "com.cn",
  "com.mx",
  "com.tr",
  "com.tw",
  "com.sg",
  "ac.uk",
  "gov.uk",
  "org.uk",
  "ne.jp",
  "or.jp",
]);

// Subdomains we always discard before deriving the tag.
const STRIPPABLE_SUBDOMAINS = new Set([
  "www",
  "app",
  "accounts",
  "auth",
  "login",
  "signup",
  "register",
  "secure",
  "my",
  "portal",
  "user",
  "users",
  "account",
  "join",
  "id",
  "sso",
  "shop",
  "store",
  "members",
  "billing",
  "checkout",
  "mail",
  "email",
  "m",
  "mobile",
  "web",
  "go",
  "get",
  "api",
  "dashboard",
]);

/**
 * Derive the registrable domain (eTLD+1) from a hostname.
 * Uses MULTI_PART_SUFFIXES as a coarse approximation of the public suffix list.
 */
export function registrableDomain(hostname: string): string {
  const host = hostname.toLowerCase().replace(/\.+$/, "");
  if (!host) return "";
  // IPv4 / IPv6 — return as-is, no tag derivation makes sense.
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host) || host.startsWith("[")) return host;
  const parts = host.split(".");
  if (parts.length <= 2) return parts.join(".");

  const lastTwo = parts.slice(-2).join(".");
  if (MULTI_PART_SUFFIXES.has(lastTwo) && parts.length >= 3) {
    return parts.slice(-3).join(".");
  }
  return lastTwo;
}

/**
 * Convert a hostname into a clean tag for use in `you+<tag>@gmail.com`.
 *  - Strips subdomains (www, accounts, etc.)
 *  - Drops the public suffix (.com / .co.uk / etc.)
 *  - Keeps the brand only
 *  - Lowercase, alphanumeric + dash
 */
export function tagFromHostname(hostname: string): string {
  const reg = registrableDomain(hostname);
  if (!reg) return "site";

  const parts = hostname.toLowerCase().split(".");
  const regParts = reg.split(".");

  // The "subdomain layers" are everything before the registrable domain.
  const subdomainLayers = parts.slice(0, parts.length - regParts.length);

  // Pick the brand: the leftmost label of the registrable domain.
  // e.g. "spotify.com" → "spotify"; "spotify.co.uk" → "spotify".
  let brand = regParts[0] ?? "";

  // If every subdomain layer is in the strip list, brand is fine.
  // If a subdomain is *not* strippable (e.g. "shop.shopify.com"), we may want
  // to incorporate it — but only if the brand itself is generic ("shopify",
  // "github" are fine; "myapp" + "users.something.com" is rare).
  // Conservative rule: keep brand as-is unless brand is empty or numeric.
  if (!brand || /^\d+$/.test(brand)) {
    brand =
      subdomainLayers.find((s) => !STRIPPABLE_SUBDOMAINS.has(s)) ??
      subdomainLayers[0] ??
      "site";
  }

  return cleanTag(brand);
}

/** Sanitize: lowercase, replace non-[a-z0-9] with `-`, collapse, trim. */
export function cleanTag(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || "site";
}

import { encodeDots, stripDots } from "./dotEncode";

export interface BuildAliasOptions {
  /**
   * If true and the provider supports it (Gmail family only), encode the tag
   * additionally as a dot pattern in the local-part — this survives a
   * scammer stripping the `+tag` portion, because the dots themselves can't
   * be trivially removed without breaking the address.
   */
  useDots?: boolean;
  /**
   * If set, build a "<tag>@<customDomain>" alias instead. This is the
   * bulletproof mode — each alias is a structurally distinct email with
   * no `+` or dot pattern to strip. Requires a domain with catch-all
   * forwarding (e.g. via Cloudflare Email Routing).
   */
  customDomain?: string;
}

/** Build the tagged email: "you@gmail.com" + "spotify" → "you+spotify@gmail.com" */
export function buildAlias(
  baseEmail: string,
  tag: string,
  separator: string,
  opts: BuildAliasOptions = {},
): string {
  const safeTag = cleanTag(tag);

  // Custom-domain mode: every site gets its own bare email at our domain.
  if (opts.customDomain) {
    const domain = opts.customDomain.trim().toLowerCase().replace(/^@/, "");
    if (domain) return `${safeTag}@${domain}`;
  }

  const at = baseEmail.lastIndexOf("@");
  if (at < 1) return baseEmail;
  const local = baseEmail.slice(0, at);
  const domain = baseEmail.slice(at + 1);
  // Strip any existing +tag and any existing dots from the base local.
  const undottedBase = stripDots(local.split(separator)[0] ?? local);
  const finalLocal = opts.useDots
    ? encodeDots(undottedBase, safeTag)
    : undottedBase;
  return `${finalLocal}${separator}${safeTag}@${domain}`;
}
