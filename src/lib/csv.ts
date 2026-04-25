import type { AliasEntry } from "./types";

/** Render the alias log as a CSV string for download. */
export function entriesToCsv(entries: AliasEntry[]): string {
  const header = ["site", "alias", "tag", "created", "url", "flagged", "note"];
  const rows = entries.map((e) => [
    e.site,
    e.alias,
    e.tag,
    new Date(e.ts).toISOString(),
    e.url,
    e.flagged ? "yes" : "",
    e.note ?? "",
  ]);
  return [header, ...rows]
    .map((row) =>
      row
        .map((cell) => {
          const s = String(cell ?? "");
          return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(","),
    )
    .join("\n");
}
