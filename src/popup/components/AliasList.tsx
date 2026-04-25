import { useMemo, useState } from "react";
import { entriesToCsv } from "../../lib/csv";
import { isLikelyGmailFamily } from "../../lib/provider";
import { Trace } from "./Trace";
import type { AliasEntry, Msg, UserConfig } from "../../lib/types";

interface Props {
  config: UserConfig;
  entries: AliasEntry[];
  onRefresh: () => Promise<void>;
  onConfigChange: (cfg: UserConfig) => Promise<void> | void;
}

type Filter = "all" | "flagged";

export function AliasList({
  config,
  entries,
  onRefresh,
  onConfigChange,
}: Props) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [traceOpen, setTraceOpen] = useState(false);
  const isGmail = isLikelyGmailFamily(config.baseEmail);

  const filtered = useMemo(() => {
    let list = entries;
    if (filter === "flagged") list = list.filter((e) => e.flagged);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (e) =>
          e.site.toLowerCase().includes(q) ||
          e.tag.toLowerCase().includes(q) ||
          e.alias.toLowerCase().includes(q) ||
          (e.note ?? "").toLowerCase().includes(q),
      );
    }
    return list;
  }, [entries, filter, query]);

  const flaggedCount = entries.filter((e) => e.flagged).length;

  async function toggleFlag(entry: AliasEntry) {
    await chrome.runtime.sendMessage({
      type: "log:flag",
      id: entry.id,
      flagged: !entry.flagged,
    } as Msg);
    await onRefresh();
  }

  async function remove(entry: AliasEntry) {
    await chrome.runtime.sendMessage({
      type: "log:delete",
      id: entry.id,
    } as Msg);
    await onRefresh();
  }

  function exportCsv() {
    const csv = entriesToCsv(entries);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `whoknows-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (traceOpen) {
    return (
      <div className="flex h-[480px] flex-col bg-zinc-950 text-zinc-100">
        <Trace
          config={config}
          entries={entries}
          onClose={() => setTraceOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="flex h-[480px] flex-col bg-zinc-950 text-zinc-100">
      <header className="flex items-center justify-between border-b border-zinc-800 px-3 py-2">
        <div className="flex items-center gap-2">
          <span>⚡</span>
          <span className="text-sm font-semibold">whoknows</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() =>
              onConfigChange({ ...config, enabled: !config.enabled })
            }
            className="btn text-[10px]"
            title={config.enabled ? "Pause auto-detection" : "Resume"}
          >
            {config.enabled ? "● on" : "○ paused"}
          </button>
          <button
            onClick={() => setSettingsOpen((o) => !o)}
            className="btn text-[10px]"
          >
            ⚙
          </button>
        </div>
      </header>

      {settingsOpen && (
        <div className="border-b border-zinc-800 bg-zinc-900/40 px-3 py-3 text-xs">
          <div className="mb-1 text-[10px] uppercase tracking-wider text-zinc-500">
            Base email
          </div>
          <div className="font-mono text-zinc-200">{config.baseEmail}</div>

          <label className="mt-3 flex items-center gap-2">
            <input
              type="checkbox"
              checked={config.autoFill !== false}
              onChange={(e) =>
                onConfigChange({ ...config, autoFill: e.target.checked })
              }
            />
            <span className="text-zinc-300">
              Auto-fill on detected signup forms
            </span>
          </label>
          <p className="ml-6 mt-1 text-[10px] text-zinc-500">
            Login forms are skipped automatically.
          </p>

          <div className="mt-3 rounded border border-zinc-800 bg-zinc-900/30 p-2.5">
            <div className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-zinc-400">
              Alias mode
            </div>
            <select
              className="input mb-1.5 py-1 text-[11px]"
              value={config.mode ?? "plus+dots"}
              onChange={(e) =>
                onConfigChange({
                  ...config,
                  mode: e.target.value as
                    | "plus"
                    | "plus+dots"
                    | "custom-domain",
                })
              }
            >
              <option value="plus">+tag only (basic)</option>
              {isGmail && (
                <option value="plus+dots">
                  +tag + dot-encoding (Gmail, recommended)
                </option>
              )}
              <option value="custom-domain">
                custom domain (bulletproof)
              </option>
            </select>
            {config.mode === "custom-domain" && (
              <>
                <input
                  className="input py-1 font-mono text-[11px]"
                  placeholder="alias.yourname.com"
                  value={config.customDomain ?? ""}
                  onChange={(e) =>
                    onConfigChange({
                      ...config,
                      customDomain: e.target.value
                        .trim()
                        .toLowerCase()
                        .replace(/^@/, ""),
                    })
                  }
                />
                <p className="mt-1 text-[10px] leading-relaxed text-zinc-500">
                  Aliases become{" "}
                  <span className="font-mono text-zinc-300">
                    spotify@{config.customDomain || "yourdomain.com"}
                  </span>{" "}
                  — bulletproof against tag-stripping. Setup needs ~5 min;
                  see CUSTOM_DOMAIN.md in the repo.
                </p>
              </>
            )}
            {config.mode === "plus+dots" && isGmail && (
              <p className="mt-1 text-[10px] leading-relaxed text-zinc-500">
                Encodes the site as a dot pattern in your local-part. A
                scammer who strips +sitename can't strip the dots without
                breaking the address.
              </p>
            )}
            {config.mode === "plus" && (
              <p className="mt-1 text-[10px] leading-relaxed text-amber-200/80">
                ⚠ Vulnerable to +tag stripping. A scammer can recover your
                base email with a one-line regex.
              </p>
            )}
            {!isGmail && config.mode !== "custom-domain" && (
              <p className="mt-2 rounded border border-amber-500/30 bg-amber-500/5 p-1.5 text-[10px] leading-relaxed text-amber-200">
                Your provider doesn't ignore dots, so dot-encoding isn't
                available. For bulletproof aliases, switch to "custom domain"
                mode — see CUSTOM_DOMAIN.md for the 5-min setup guide.
              </p>
            )}
          </div>

          <button
            className="btn mt-3 text-[10px] text-red-300 hover:text-red-200"
            onClick={() =>
              onConfigChange({ ...config, baseEmail: "", enabled: false })
            }
          >
            Reset
          </button>
        </div>
      )}

      <div className="flex items-center gap-1.5 border-b border-zinc-800 px-3 py-2">
        <input
          className="input flex-1 py-1 text-[11px]"
          placeholder="search sites, tags, notes…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          onClick={() => setFilter(filter === "all" ? "flagged" : "all")}
          className="btn whitespace-nowrap text-[10px]"
          title="Show only flagged sites"
        >
          {filter === "flagged" ? "🚩 flagged" : "all"}{" "}
          <span className="text-zinc-500">({flaggedCount})</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <EmptyState hasEntries={entries.length > 0} />
        ) : (
          <ul>
            {filtered.map((e) => (
              <li
                key={e.id}
                className="group border-b border-zinc-900 px-3 py-2 hover:bg-zinc-900/40"
              >
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <Favicon site={e.site} />
                      <span className="truncate text-sm font-medium text-zinc-100">
                        {e.site}
                      </span>
                      {e.flagged && (
                        <span className="rounded bg-red-500/15 px-1 text-[10px] text-red-300">
                          leaked
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[11px] text-zinc-400">
                      {e.alias}
                    </div>
                    <div className="mt-0.5 text-[10px] text-zinc-500">
                      {timeAgo(e.ts)}
                    </div>
                    {e.note && (
                      <div className="mt-1 text-[11px] italic text-zinc-400">
                        "{e.note}"
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1 opacity-0 transition group-hover:opacity-100">
                    <button
                      onClick={() => toggleFlag(e)}
                      className="text-[10px] text-zinc-500 hover:text-red-300"
                      title={e.flagged ? "Unflag" : "Mark as leaked"}
                    >
                      {e.flagged ? "unflag" : "flag"}
                    </button>
                    <button
                      onClick={() => remove(e)}
                      className="text-[10px] text-zinc-500 hover:text-red-300"
                    >
                      delete
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <footer className="flex items-center justify-between border-t border-zinc-800 px-3 py-2">
        <span className="text-[10px] text-zinc-500">
          {entries.length} alias{entries.length === 1 ? "" : "es"}
        </span>
        <div className="flex gap-1">
          <button
            onClick={() => setTraceOpen(true)}
            className="btn text-[10px]"
            title="Paste a sus email's address to find which site it came from"
          >
            Trace email
          </button>
          <button
            disabled={entries.length === 0}
            onClick={exportCsv}
            className="btn text-[10px]"
          >
            Export CSV
          </button>
        </div>
      </footer>
    </div>
  );
}

function EmptyState({ hasEntries }: { hasEntries: boolean }) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center">
      <p className="text-sm text-zinc-300">
        {hasEntries ? "Nothing matches that filter." : "No tagged signups yet."}
      </p>
      {!hasEntries && (
        <p className="mt-2 text-xs leading-relaxed text-zinc-500">
          Visit a website with an email signup form, click the{" "}
          <span className="rounded-full bg-violet-500 px-2 py-0.5 text-[10px] text-white">
            ⚡
          </span>{" "}
          badge, and the alias will show up here.
        </p>
      )}
    </div>
  );
}

function Favicon({ site }: { site: string }) {
  // Local-only "initial circle" — no network call, so the user's signup
  // history is never leaked to a third-party favicon service.
  const ch = (site.replace(/^www\./, "")[0] ?? "?").toUpperCase();
  const hue = hashHue(site);
  return (
    <span
      style={{
        background: `hsl(${hue}, 60%, 40%)`,
        color: "white",
        width: 14,
        height: 14,
        fontSize: 9,
        fontWeight: 700,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 3,
        flexShrink: 0,
      }}
    >
      {ch}
    </span>
  );
}

function hashHue(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h) % 360;
}

function timeAgo(ts: number): string {
  const sec = Math.max(1, Math.floor((Date.now() - ts) / 1000));
  if (sec < 60) return `${sec}s ago`;
  if (sec < 3600) return `${Math.floor(sec / 60)}m ago`;
  if (sec < 86400) return `${Math.floor(sec / 3600)}h ago`;
  if (sec < 86400 * 7) return `${Math.floor(sec / 86400)}d ago`;
  return new Date(ts).toLocaleDateString();
}
