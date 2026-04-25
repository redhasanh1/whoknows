import { describe, expect, it } from "vitest";
import {
  encodeDots,
  stripDots,
  findTagByDotPattern,
} from "../src/lib/dotEncode";
import { buildAlias } from "../src/lib/tag";

describe("encodeDots", () => {
  it("is deterministic", () => {
    expect(encodeDots("gayboy", "amazon")).toBe(
      encodeDots("gayboy", "amazon"),
    );
  });

  it("differs between distinct tags (typically)", () => {
    const a = encodeDots("hasaniqbal", "amazon");
    const b = encodeDots("hasaniqbal", "spotify");
    const c = encodeDots("hasaniqbal", "linkedin");
    expect(new Set([a, b, c]).size).toBe(3);
  });

  it("strips back to the original local-part", () => {
    expect(stripDots(encodeDots("gayboy", "amazon"))).toBe("gayboy");
    expect(stripDots(encodeDots("hasaniqbal", "spotify"))).toBe("hasaniqbal");
  });

  it("never produces an undotted output (always at least one dot)", () => {
    for (const tag of ["a", "b", "c", "d", "e", "f", "g"]) {
      const enc = encodeDots("gayboy", tag);
      expect(enc.includes(".")).toBe(true);
    }
  });

  it("is a no-op for too-short locals", () => {
    expect(encodeDots("a", "amazon")).toBe("a");
    expect(encodeDots("", "amazon")).toBe("");
  });
});

describe("buildAlias with useDots", () => {
  it("inserts dots in the local for Gmail-style use", () => {
    const a = buildAlias("gayboy@gmail.com", "amazon", "+", { useDots: true });
    expect(a.endsWith("+amazon@gmail.com")).toBe(true);
    expect(a.split("@")[0].includes(".")).toBe(true);
  });

  it("does not change non-Gmail behavior when useDots is false", () => {
    expect(buildAlias("gayboy@hotmail.com", "amazon", "+")).toBe(
      "gayboy+amazon@hotmail.com",
    );
  });

  it("strips existing dots before re-encoding", () => {
    const a = buildAlias("g.ay.boy@gmail.com", "amazon", "+", {
      useDots: true,
    });
    expect(stripDots(a.split("@")[0].split("+")[0])).toBe("gayboy");
  });
});

describe("findTagByDotPattern", () => {
  it("recovers the tag from a stripped alias", () => {
    const tag = "amazon";
    const dotted = encodeDots("hasaniqbal", tag);
    expect(findTagByDotPattern(dotted, "hasaniqbal", [tag, "spotify", "linkedin"])).toBe(
      tag,
    );
  });

  it("recovers the tag from a still-intact +tag@ form", () => {
    const dotted = encodeDots("hasaniqbal", "amazon");
    const recv = `${dotted}+amazon`;
    expect(findTagByDotPattern(recv, "hasaniqbal", ["amazon"])).toBe("amazon");
  });

  it("returns null when the local doesn't collapse to the base", () => {
    expect(findTagByDotPattern("someone.else", "hasaniqbal", ["amazon"])).toBeNull();
  });

  it("returns one of the candidate tags or null", () => {
    // Hash may or may not match an arbitrary pattern; we just assert the
    // contract — the result is null or one of the supplied candidates.
    const candidates = ["amazon", "spotify", "linkedin"];
    const result = findTagByDotPattern(
      "hasan.iqbal",
      "hasaniqbal",
      candidates,
    );
    expect(result === null || candidates.includes(result)).toBe(true);
  });
});
