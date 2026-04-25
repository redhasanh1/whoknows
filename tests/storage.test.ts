import { describe, expect, it, beforeEach } from "vitest";
import {
  getConfig,
  setConfig,
  listEntries,
  addEntry,
  flagEntry,
  deleteEntry,
  clearAll,
} from "../src/lib/storage";
import { entriesToCsv } from "../src/lib/csv";
import type { AliasEntry } from "../src/lib/types";

function entry(overrides: Partial<AliasEntry> = {}): AliasEntry {
  return {
    id: overrides.id ?? Math.random().toString(36).slice(2),
    site: "spotify.com",
    tag: "spotify",
    alias: "you+spotify@gmail.com",
    ts: Date.now(),
    url: "https://spotify.com/signup",
    ...overrides,
  };
}

describe("storage round-trips", () => {
  beforeEach(async () => {
    await clearAll();
  });

  it("starts with no config", async () => {
    expect(await getConfig()).toBeNull();
  });

  it("persists a config", async () => {
    await setConfig({ baseEmail: "you@gmail.com", enabled: true });
    const cfg = await getConfig();
    expect(cfg?.baseEmail).toBe("you@gmail.com");
    expect(cfg?.enabled).toBe(true);
  });

  it("rejects malformed configs on read", async () => {
    // simulate corrupted storage: write something without an @ symbol
    await setConfig({ baseEmail: "not-an-email", enabled: true });
    const cfg = await getConfig();
    expect(cfg).toBeNull();
  });

  it("appends entries newest-first", async () => {
    const a = entry({ id: "1", site: "spotify.com" });
    const b = entry({ id: "2", site: "linkedin.com" });
    await addEntry(a);
    await addEntry(b);
    const list = await listEntries();
    expect(list.map((e) => e.id)).toEqual(["2", "1"]);
  });

  it("dedupes on (site, alias)", async () => {
    await addEntry(entry({ id: "1", site: "spotify.com", alias: "you+spotify@gmail.com", ts: 100 }));
    await addEntry(entry({ id: "2", site: "spotify.com", alias: "you+spotify@gmail.com", ts: 200 }));
    const list = await listEntries();
    expect(list).toHaveLength(1);
    expect(list[0].ts).toBe(200); // updated timestamp
  });

  it("flags and unflags entries", async () => {
    await addEntry(entry({ id: "1" }));
    await flagEntry("1", true, "got casino spam");
    let list = await listEntries();
    expect(list[0].flagged).toBe(true);
    expect(list[0].note).toBe("got casino spam");
    await flagEntry("1", false);
    list = await listEntries();
    expect(list[0].flagged).toBe(false);
  });

  it("deletes by id", async () => {
    await addEntry(entry({ id: "1", site: "spotify.com" }));
    await addEntry(entry({ id: "2", site: "linkedin.com", alias: "you+linkedin@gmail.com" }));
    await deleteEntry("1");
    const list = await listEntries();
    expect(list.map((e) => e.id)).toEqual(["2"]);
  });
});

describe("entriesToCsv", () => {
  it("includes a header and quotes commas/newlines", () => {
    const csv = entriesToCsv([
      entry({
        id: "1",
        site: "spotify.com",
        tag: "spotify",
        alias: "you+spotify@gmail.com",
        ts: new Date("2026-04-25T00:00:00Z").getTime(),
        url: "https://spotify.com/signup",
        flagged: true,
        note: "weird, comma-laden, note",
      }),
    ]);
    expect(csv.split("\n")[0]).toBe(
      "site,alias,tag,created,url,flagged,note",
    );
    expect(csv).toContain("\"weird, comma-laden, note\"");
    expect(csv).toContain("yes"); // flagged column
  });
});
