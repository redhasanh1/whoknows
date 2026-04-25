import type { UserConfig, AliasEntry } from "./types";

// chrome.storage shape:
//   - `config`  → UserConfig
//   - `entries` → AliasEntry[]
//
// We keep the entire log in one key for v1; <10K entries is well under quota.
// At scale we'd shard by date, but no real user has 10K signups.

const KEY_CONFIG = "config";
const KEY_ENTRIES = "entries";

interface StorageBackend {
  get(keys: string[]): Promise<Record<string, unknown>>;
  set(values: Record<string, unknown>): Promise<void>;
}

/** Use chrome.storage.local in the extension; in tests, an in-memory map. */
function getBackend(): StorageBackend {
  type ChromeAPI = {
    storage?: {
      local?: {
        get: (keys: string[]) => Promise<Record<string, unknown>>;
        set: (values: Record<string, unknown>) => Promise<void>;
      };
    };
  };
  const w = (
    typeof globalThis !== "undefined" ? globalThis : {}
  ) as unknown as { chrome?: ChromeAPI };
  if (w.chrome?.storage?.local) {
    return {
      get: (keys) => w.chrome!.storage!.local!.get(keys),
      set: (values) => w.chrome!.storage!.local!.set(values),
    };
  }
  // In-memory fallback for tests / Node.
  const mem = new Map<string, unknown>();
  return {
    async get(keys) {
      const out: Record<string, unknown> = {};
      for (const k of keys) if (mem.has(k)) out[k] = mem.get(k);
      return out;
    },
    async set(values) {
      for (const [k, v] of Object.entries(values)) mem.set(k, v);
    },
  };
}

const backend = getBackend();

export async function getConfig(): Promise<UserConfig | null> {
  const r = await backend.get([KEY_CONFIG]);
  const cfg = r[KEY_CONFIG];
  if (!cfg || typeof cfg !== "object") return null;
  const c = cfg as Partial<UserConfig>;
  if (typeof c.baseEmail !== "string" || !c.baseEmail.includes("@")) return null;
  const mode: "plus" | "plus+dots" | "custom-domain" =
    c.mode === "plus"
      ? "plus"
      : c.mode === "custom-domain"
        ? "custom-domain"
        : "plus+dots";
  return {
    baseEmail: c.baseEmail,
    enabled: c.enabled !== false,
    autoFill: c.autoFill !== false,
    mode,
    customDomain: typeof c.customDomain === "string" ? c.customDomain : undefined,
  };
}

export async function setConfig(cfg: UserConfig): Promise<void> {
  await backend.set({ [KEY_CONFIG]: cfg });
}

export async function listEntries(): Promise<AliasEntry[]> {
  const r = await backend.get([KEY_ENTRIES]);
  const v = r[KEY_ENTRIES];
  if (!Array.isArray(v)) return [];
  return v as AliasEntry[];
}

export async function addEntry(entry: AliasEntry): Promise<void> {
  const cur = await listEntries();
  // Deduplicate on (site, alias) — re-using the same alias on the same site
  // shouldn't spam the log.
  const existingIdx = cur.findIndex(
    (e) => e.site === entry.site && e.alias === entry.alias,
  );
  if (existingIdx >= 0) {
    cur[existingIdx] = { ...cur[existingIdx], ts: entry.ts, url: entry.url };
  } else {
    cur.unshift(entry);
  }
  await backend.set({ [KEY_ENTRIES]: cur });
}

export async function flagEntry(
  id: string,
  flagged: boolean,
  note?: string,
): Promise<void> {
  const cur = await listEntries();
  const idx = cur.findIndex((e) => e.id === id);
  if (idx < 0) return;
  cur[idx] = { ...cur[idx], flagged, note };
  await backend.set({ [KEY_ENTRIES]: cur });
}

export async function deleteEntry(id: string): Promise<void> {
  const cur = await listEntries();
  const next = cur.filter((e) => e.id !== id);
  await backend.set({ [KEY_ENTRIES]: next });
}

export async function clearAll(): Promise<void> {
  await backend.set({ [KEY_CONFIG]: null, [KEY_ENTRIES]: [] });
}
