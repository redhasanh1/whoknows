import type { ProviderId, ProviderInfo } from "./types";

const RULES: { match: RegExp; info: ProviderInfo }[] = [
  {
    match: /^(gmail\.com|googlemail\.com)$/i,
    info: { id: "gmail", separator: "+", supported: true },
  },
  {
    match: /^(outlook\.com|hotmail\.com|live\.com|msn\.com)$/i,
    info: {
      id: "outlook",
      separator: "+",
      supported: true,
      notes:
        "Outlook supports plus-tagging on the receiving side, but its own signup forms historically reject + in the local-part. If you're signing up to a Microsoft service, plain email is safer.",
    },
  },
  {
    match: /^yahoo\.([a-z.]+)$/i,
    info: {
      id: "yahoo",
      separator: "-",
      supported: true,
      notes: "Yahoo uses '-' as the tag separator, not '+'.",
    },
  },
  {
    match: /^(proton\.me|protonmail\.com|pm\.me)$/i,
    info: { id: "proton", separator: "+", supported: true },
  },
  {
    match: /^(icloud\.com|me\.com|mac\.com)$/i,
    info: { id: "icloud", separator: "+", supported: true },
  },
  {
    match: /^(fastmail\.com|fastmail\.fm)$/i,
    info: { id: "fastmail", separator: "+", supported: true },
  },
];

/**
 * Detect the email provider from a base email and return the tag separator
 * and any caveats. Falls back to "+" for unknown providers (a common default).
 */
export function detectProvider(email: string): ProviderInfo {
  const at = email.lastIndexOf("@");
  if (at < 1) return { id: "other", separator: "+", supported: false };
  const domain = email.slice(at + 1).toLowerCase();
  for (const rule of RULES) {
    if (rule.match.test(domain)) return rule.info;
  }
  return {
    id: "other",
    separator: "+",
    supported: true,
    notes:
      "Unknown email provider. Most mail servers honor '+' as a sub-addressing separator, but some don't. Check with a test email first.",
  };
}

export function providerSeparator(email: string): string {
  return detectProvider(email).separator;
}

export function isLikelyGmailFamily(email: string): boolean {
  const id: ProviderId = detectProvider(email).id;
  return id === "gmail";
}
