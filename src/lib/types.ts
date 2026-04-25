export interface UserConfig {
  baseEmail: string; // e.g. "you@gmail.com"
  enabled: boolean; // master toggle
  autoFill?: boolean; // auto-fill on detected signup forms (default true)
  /**
   * "plus" — only `you+sitename@gmail.com` (vulnerable to + stripping)
   * "plus+dots" — also encode the site as a dot pattern (Gmail only;
   *   survives a scammer who strips the `+sitename` tag)
   * "custom-domain" — use `<sitename>@<customDomain>` (bulletproof; needs
   *   a custom domain with catch-all forwarding, e.g. via Cloudflare).
   */
  mode?: "plus" | "plus+dots" | "custom-domain";
  /**
   * The user's catch-all domain (e.g. "alias.yourname.com"). Required when
   * mode === "custom-domain". All aliases become "<tag>@<customDomain>".
   */
  customDomain?: string;
}

export interface AliasEntry {
  id: string; // uuid
  site: string; // hostname like "spotify.com"
  tag: string; // "spotify"
  alias: string; // "you+spotify@gmail.com"
  ts: number; // creation time
  url: string; // the page where it was used
  flagged?: boolean; // user marked the site as having leaked
  note?: string;
}

export type ProviderId =
  | "gmail"
  | "outlook"
  | "yahoo"
  | "proton"
  | "icloud"
  | "fastmail"
  | "other";

export interface ProviderInfo {
  id: ProviderId;
  separator: string; // "+" for most, "-" for yahoo
  supported: boolean; // some providers strip tags or reject them
  notes?: string;
}

/** Messages between content script ⇄ background ⇄ popup. */
export type Msg =
  | { type: "log:create"; entry: AliasEntry }
  | { type: "log:list" }
  | { type: "log:flag"; id: string; flagged: boolean; note?: string }
  | { type: "log:delete"; id: string }
  | { type: "config:get" }
  | { type: "config:set"; config: UserConfig };

export type Reply<T extends Msg["type"]> = T extends "log:list"
  ? { entries: AliasEntry[] }
  : T extends "config:get"
    ? { config: UserConfig | null }
    : { ok: boolean };
