import { describe, expect, it } from "vitest";
import {
  detectProvider,
  providerSeparator,
  isLikelyGmailFamily,
} from "../src/lib/provider";

describe("detectProvider", () => {
  it("recognises Gmail and Googlemail", () => {
    expect(detectProvider("you@gmail.com").id).toBe("gmail");
    expect(detectProvider("you@googlemail.com").id).toBe("gmail");
  });

  it("recognises Microsoft mail family", () => {
    expect(detectProvider("you@outlook.com").id).toBe("outlook");
    expect(detectProvider("you@hotmail.com").id).toBe("outlook");
    expect(detectProvider("you@live.com").id).toBe("outlook");
  });

  it("recognises Yahoo with '-' separator", () => {
    expect(detectProvider("you@yahoo.com").id).toBe("yahoo");
    expect(detectProvider("you@yahoo.co.uk").id).toBe("yahoo");
    expect(detectProvider("you@yahoo.com").separator).toBe("-");
  });

  it("recognises Proton, iCloud, Fastmail", () => {
    expect(detectProvider("you@proton.me").id).toBe("proton");
    expect(detectProvider("you@protonmail.com").id).toBe("proton");
    expect(detectProvider("you@icloud.com").id).toBe("icloud");
    expect(detectProvider("you@fastmail.com").id).toBe("fastmail");
  });

  it("falls back to 'other' with '+' default for unknown domains", () => {
    expect(detectProvider("you@my-company.com").id).toBe("other");
    expect(detectProvider("you@my-company.com").separator).toBe("+");
  });

  it("treats malformed emails as unsupported", () => {
    expect(detectProvider("not-an-email").supported).toBe(false);
    expect(detectProvider("").supported).toBe(false);
  });

  it("is case-insensitive on the domain", () => {
    expect(detectProvider("you@GMAIL.com").id).toBe("gmail");
  });
});

describe("providerSeparator", () => {
  it("returns + for Gmail and - for Yahoo", () => {
    expect(providerSeparator("a@gmail.com")).toBe("+");
    expect(providerSeparator("a@yahoo.com")).toBe("-");
  });
});

describe("isLikelyGmailFamily", () => {
  it("returns true for gmail and googlemail", () => {
    expect(isLikelyGmailFamily("a@gmail.com")).toBe(true);
    expect(isLikelyGmailFamily("a@googlemail.com")).toBe(true);
  });
  it("returns false for everyone else", () => {
    expect(isLikelyGmailFamily("a@outlook.com")).toBe(false);
    expect(isLikelyGmailFamily("a@yahoo.com")).toBe(false);
  });
});
