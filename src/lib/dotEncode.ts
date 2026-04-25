/**
 * Dot-encoding for Gmail addresses.
 *
 * Gmail ignores dots in the local-part: `g.ayboy@gmail.com`,
 * `ga.yboy@gmail.com`, `gay.boy@gmail.com` all route to `gayboy@gmail.com`.
 *
 * This means we can encode a site identifier into a unique pattern of dots
 * that survives stripping of the `+sitename` tag. A scammer who strips
 * everything between `+` and `@` is left with the dotted local-part — and
 * the dot pattern still uniquely identifies the originating site.
 *
 *   gayboy + amazon  →  g.ayboy+amazon@gmail.com
 *   strip "+amazon"  →  g.ayboy@gmail.com
 *   look up dot pattern in local log → "Amazon"
 *
 * Works ONLY for Gmail / Googlemail / Google Workspace. Hotmail, Outlook,
 * Yahoo, iCloud, Proton all treat dots as significant — for those we fall
 * back to plus-only.
 */

/** Hash a string into a 32-bit unsigned int. */
function hash32(s: string): number {
  let h = 2166136261; // FNV-1a offset basis
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = (h * 16777619) >>> 0;
  }
  return h >>> 0;
}

/**
 * Encode a tag into a dot pattern over a local-part.
 * Returns the dotted local-part (e.g. "g.ayboy" for tag="amazon", local="gayboy").
 *
 * Deterministic: same tag + same local always produce the same encoding.
 *
 * The bottom (local.length - 1) bits of the hash select which gap positions
 * get a dot. Pattern 0 (no dots) is reserved for the un-tagged base — we
 * always inject at least one dot when encoding.
 */
export function encodeDots(local: string, tag: string): string {
  if (local.length < 2 || !tag) return local;

  const gaps = local.length - 1;
  const mask = (1 << gaps) - 1;
  let pattern = hash32(tag) & mask;
  // Reserve pattern=0 for the bare base email; any 0 mapping bumps to 1.
  if (pattern === 0) pattern = 1;

  let out = "";
  for (let i = 0; i < local.length; i++) {
    out += local[i];
    if (i < gaps && pattern & (1 << i)) out += ".";
  }
  return out;
}

/** Strip dots so a dotted local can be compared against the canonical base. */
export function stripDots(local: string): string {
  return local.replace(/\./g, "");
}

/**
 * Given a received local-part (e.g. one extracted from a spam email's "to"
 * field) and the user's canonical base local, attempt to identify which
 * tag a known list of (tag, encoding) pairs the dot pattern matches.
 *
 * Returns the matching tag, or null if no match.
 */
export function findTagByDotPattern(
  receivedLocal: string,
  baseLocal: string,
  knownTags: string[],
): string | null {
  // First sanity-check: must collapse to the same base when dots are stripped.
  // (Allow a leading +tag too — strip that first.)
  const cleaned = receivedLocal.replace(/\+[^@]*$/, "");
  if (stripDots(cleaned).toLowerCase() !== baseLocal.toLowerCase()) {
    return null;
  }
  for (const tag of knownTags) {
    if (encodeDots(baseLocal, tag).toLowerCase() === cleaned.toLowerCase()) {
      return tag;
    }
  }
  return null;
}
