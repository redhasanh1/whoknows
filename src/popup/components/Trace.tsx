import { useMemo, useState } from "react";
import { findTagByDotPattern, stripDots } from "../../lib/dotEncode";
import { detectProvider } from "../../lib/provider";
import type { AliasEntry, UserConfig } from "../../lib/types";

interface Props {
  config: UserConfig;
  entries: AliasEntry[];
  onClose: () => void;
}

interface TraceResult {
  match?: AliasEntry;
  matchedBy: "exact" | "dot-pattern" | "base-only" | "none";
  detail: string;
}

/** Try to find which signup an email's "to" address corresponds to. */
function trace(
  toAddress: string,
  config: UserConfig,
  entries: AliasEntry[],
): TraceResult {
  const at = toAddress.lastIndexOf("@");
  if (at < 1)
    return { matchedBy: "none", detail: "Doesn't look like an email address." };
  const recvLocal = toAddress.slice(0, at).toLowerCase();
  const recvDomain = toAddress.slice(at + 1).toLowerCase();
  const baseAt = config.baseEmail.lastIndexOf("@");
  const baseLocal = config.baseEmail.slice(0, baseAt).toLowerCase();
  const baseDomain = config.baseEmail.slice(baseAt + 1).toLowerCase();

  // Custom-domain mode: aliases live at customDomain, not the base email's domain.
  if (config.mode === "custom-domain" && config.customDomain) {
    if (recvDomain === config.customDomain.toLowerCase()) {
      const found = entries.find(
        (e) => e.alias.toLowerCase() === toAddress.toLowerCase(),
      );
      if (found) {
        return {
          match: found,
          matchedBy: "exact",
          detail: `Exact custom-domain match. This was sent to your ${found.site} alias.`,
        };
      }
      // Local-part of recv is just the tag in custom-domain mode.
      const guessTag = recvLocal;
      const e = entries.find(
        (x) => x.tag.toLowerCase() === guessTag.toLowerCase(),
      );
      if (e) {
        return {
          match: e,
          matchedBy: "exact",
          detail: `Custom-domain alias for ${e.site}.`,
        };
      }
      return {
        matchedBy: "none",
        detail: `Sent to ${toAddress} on your custom domain, but no matching log entry was found. Did you sign up to a site that whoknows didn't catch?`,
      };
    }
  }

  if (recvDomain !== baseDomain) {
    return {
      matchedBy: "none",
      detail: `Domain ${recvDomain} doesn't match your base email's domain ${baseDomain}.`,
    };
  }

  // 1. Exact alias match (full +tag preserved).
  const exact = entries.find(
    (e) => e.alias.toLowerCase() === toAddress.toLowerCase(),
  );
  if (exact) {
    return {
      match: exact,
      matchedBy: "exact",
      detail: `Exact match. The +${exact.tag} tag is intact, so this email genuinely came in addressed to your ${exact.site} alias.`,
    };
  }

  // 2. Dot-pattern match (works after +tag was stripped on Gmail).
  const provider = detectProvider(config.baseEmail);
  if (provider.id === "gmail") {
    const knownTags = entries.map((e) => e.tag);
    const matchedTag = findTagByDotPattern(
      recvLocal,
      stripDots(baseLocal),
      knownTags,
    );
    if (matchedTag) {
      const e = entries.find((x) => x.tag === matchedTag);
      if (e) {
        return {
          match: e,
          matchedBy: "dot-pattern",
          detail: `+${e.tag} tag stripped, but the dot pattern survives — this points to ${e.site}. Likely they leaked or sold your address.`,
        };
      }
    }
  }

  // 3. Base-local match (no information beyond "it's mail to you").
  const recvNoTag = recvLocal.split("+")[0];
  if (stripDots(recvNoTag) === stripDots(baseLocal)) {
    return {
      matchedBy: "base-only",
      detail:
        "Mail to your base address — both the +tag and any dot pattern have been stripped. Can't pin it to a specific signup. Use a custom-domain or relay alias service to defeat this attacker.",
    };
  }

  return {
    matchedBy: "none",
    detail: "Can't match this address to any of your aliases.",
  };
}

export function Trace({ config, entries, onClose }: Props) {
  const [val, setVal] = useState("");

  const result = useMemo<TraceResult | null>(() => {
    const v = val.trim();
    if (!v) return null;
    return trace(v, config, entries);
  }, [val, config, entries]);

  return (
    <div className="bg-zinc-950 text-zinc-100 px-3 py-3">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Trace an email</h2>
        <button
          onClick={onClose}
          className="text-xs text-zinc-500 hover:text-zinc-300"
        >
          back
        </button>
      </div>
      <p className="mb-2 text-[11px] text-zinc-500">
        Paste the address from a suspicious email's "To:" field. We'll figure
        out which signup it came from — even if the +tag was stripped.
      </p>
      <input
        autoFocus
        className="input font-mono text-[11px]"
        placeholder={`e.g. ${config.baseEmail.replace("@", "+spotify@")}`}
        value={val}
        onChange={(e) => setVal(e.target.value)}
      />

      {result && (
        <div className="mt-3 rounded-md border border-zinc-800 bg-zinc-900/40 p-3">
          <ResultBadge kind={result.matchedBy} />
          {result.match && (
            <div className="mt-2 flex items-center gap-1.5">
              <span className="text-sm font-medium text-zinc-100">
                {result.match.site}
              </span>
              <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                +{result.match.tag}
              </span>
            </div>
          )}
          <p className="mt-2 text-[11px] leading-relaxed text-zinc-300">
            {result.detail}
          </p>
        </div>
      )}
    </div>
  );
}

function ResultBadge({ kind }: { kind: TraceResult["matchedBy"] }) {
  const map: Record<TraceResult["matchedBy"], { label: string; cls: string }> = {
    exact: { label: "Exact match", cls: "bg-violet-500/15 text-violet-200 border-violet-500/40" },
    "dot-pattern": {
      label: "Dot-pattern match",
      cls: "bg-amber-500/15 text-amber-200 border-amber-500/40",
    },
    "base-only": {
      label: "Base address",
      cls: "bg-red-500/15 text-red-200 border-red-500/40",
    },
    none: { label: "No match", cls: "bg-zinc-800 text-zinc-400 border-zinc-700" },
  };
  const v = map[kind];
  return (
    <span
      className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-medium ${v.cls}`}
    >
      {v.label}
    </span>
  );
}
