import { describe, expect, it } from "vitest";
import {
  buildAlias,
  cleanTag,
  registrableDomain,
  tagFromHostname,
} from "../src/lib/tag";

describe("registrableDomain", () => {
  it("handles plain .com", () => {
    expect(registrableDomain("spotify.com")).toBe("spotify.com");
    expect(registrableDomain("www.spotify.com")).toBe("spotify.com");
    expect(registrableDomain("accounts.spotify.com")).toBe("spotify.com");
  });

  it("handles country code TLDs", () => {
    expect(registrableDomain("amazon.co.uk")).toBe("amazon.co.uk");
    expect(registrableDomain("www.amazon.co.uk")).toBe("amazon.co.uk");
    expect(registrableDomain("portal.gov.uk")).toBe("portal.gov.uk");
  });

  it("handles unusual TLDs", () => {
    expect(registrableDomain("linear.app")).toBe("linear.app");
    expect(registrableDomain("example.dev")).toBe("example.dev");
  });

  it("handles localhost / IPs gracefully", () => {
    expect(registrableDomain("localhost")).toBe("localhost");
    expect(registrableDomain("127.0.0.1")).toBe("127.0.0.1");
  });

  it("handles trailing dots", () => {
    expect(registrableDomain("spotify.com.")).toBe("spotify.com");
  });
});

describe("tagFromHostname", () => {
  it("strips www and uses the brand", () => {
    expect(tagFromHostname("www.spotify.com")).toBe("spotify");
    expect(tagFromHostname("spotify.com")).toBe("spotify");
  });

  it("strips signup-y subdomains", () => {
    expect(tagFromHostname("accounts.spotify.com")).toBe("spotify");
    expect(tagFromHostname("login.linkedin.com")).toBe("linkedin");
    expect(tagFromHostname("auth.discord.com")).toBe("discord");
  });

  it("preserves the brand for unusual TLDs", () => {
    expect(tagFromHostname("app.linear.app")).toBe("linear");
    expect(tagFromHostname("vercel.com")).toBe("vercel");
    expect(tagFromHostname("dub.co")).toBe("dub");
  });

  it("handles ccTLDs and multi-part suffixes", () => {
    expect(tagFromHostname("amazon.co.uk")).toBe("amazon");
    expect(tagFromHostname("www.amazon.co.uk")).toBe("amazon");
    expect(tagFromHostname("shop.flipkart.com")).toBe("flipkart");
  });

  it("falls back gracefully on degenerate input", () => {
    expect(tagFromHostname("")).toBe("site");
    expect(tagFromHostname("localhost")).toBe("localhost");
  });

  it("handles hyphenated brands", () => {
    expect(tagFromHostname("hacker-news.com")).toBe("hacker-news");
    expect(tagFromHostname("www.t-mobile.com")).toBe("t-mobile");
  });
});

describe("cleanTag", () => {
  it("lowercases and replaces unsafe chars", () => {
    expect(cleanTag("Spotify")).toBe("spotify");
    expect(cleanTag("Hacker News")).toBe("hacker-news");
    expect(cleanTag("Foo!@#$Bar")).toBe("foo-bar");
    expect(cleanTag("---trim---")).toBe("trim");
    expect(cleanTag("")).toBe("site");
  });
});

describe("buildAlias", () => {
  it("inserts the tag with the right separator", () => {
    expect(buildAlias("you@gmail.com", "spotify", "+")).toBe(
      "you+spotify@gmail.com",
    );
    expect(buildAlias("you@yahoo.com", "spotify", "-")).toBe(
      "you-spotify@yahoo.com",
    );
  });

  it("strips an existing tag from the base email", () => {
    expect(buildAlias("you+old@gmail.com", "spotify", "+")).toBe(
      "you+spotify@gmail.com",
    );
    expect(buildAlias("you-old@yahoo.com", "netflix", "-")).toBe(
      "you-netflix@yahoo.com",
    );
  });

  it("returns the input unchanged for malformed emails", () => {
    expect(buildAlias("nope", "spotify", "+")).toBe("nope");
    expect(buildAlias("@gmail.com", "spotify", "+")).toBe("@gmail.com");
  });

  it("sanitizes the tag", () => {
    expect(buildAlias("you@gmail.com", "Hacker News!", "+")).toBe(
      "you+hacker-news@gmail.com",
    );
  });
});
