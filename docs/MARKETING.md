# Launch playbook — Show HN, Reddit, X, and beyond

Copy-paste-ready text for every platform. **Launch on a Tuesday or Wednesday morning EST** — that's when HN traffic peaks.

## Pre-launch checklist (do these in order)

- [ ] Chrome Web Store listing live (see `STORE_SUBMISSION.md`) — **the launch link must point there, not at "load unpacked"**
- [ ] Hero video uploaded (see `RECORDING.md`)
- [ ] README has the demo embedded
- [ ] First 5 GitHub stars from people you know (asks help with HN ranking)
- [ ] You're awake and at a computer for the first 4 hours after posting (engaging in comments is what drives ranking)

---

## 1 — Show HN (highest leverage)

Submit at: https://news.ycombinator.com/submit

### Title (80 char max)
```
Show HN: whoknows – find out which website sold your email
```

### URL
```
https://github.com/redhasanh1/whoknows
```
*(Chrome Web Store URL works too once published. GitHub gets technical-leaning HN voters; Web Store gets pragmatic voters. GitHub usually wins on HN.)*

### Optional self-comment to post immediately after submission

```
Author here. Quick context:

I built this because I got tired of getting casino spam and not knowing which company leaked my email. Plus-addressing (you+spotify@gmail.com) is decades old, but no one types it manually because it's friction. whoknows just auto-detects that you're on a signup form and fills the tag for you, then keeps a local log so you can trace leaks later.

The interesting part is making it work for non-Gmail users too:
- Plus-tagging is vulnerable to a one-line regex strip (and there are libraries on GitHub that exist precisely to do this).
- Gmail dot-encoding survives the strip — encode the site as a unique pattern of dots in the local-part, those are mathematically harder to remove without breaking the address.
- Custom-domain mode is the bulletproof option: pair with Cloudflare Email Routing (free if you have a domain) and every alias becomes a structurally distinct address with no recoverable base.

Zero network calls in the production code (the CI pipeline enforces this with a grep). No analytics, no accounts, no relay server in the path. MIT licensed. Source: https://github.com/redhasanh1/whoknows

Happy to answer questions about the detection heuristics, the dot-encoding scheme, or the custom-domain catch-all setup.
```

### What to do for the first 4 hours
- Reply quickly and substantively to every comment
- Don't argue, don't be defensive — answer the actual question
- If someone says "but SimpleLogin already does this," agree, then explain the niche whoknows occupies (zero-account, zero-relay, plus-addressing-native)

---

## 2 — Reddit

Post one at a time, ~30 minutes apart, so you can respond to each.

### r/privacy

**Title:**
```
I built whoknows: a Chrome extension that auto-tags Gmail signups so you can prove which website sold your email. Open source, zero relay servers.
```

**Body:**
```
The pitch is simple: every time you hit a signup form, the extension auto-fills the email field with you+sitename@gmail.com (or your email's equivalent — handles +/- separator differences and dot-encoding for Gmail).

Then if/when spam shows up addressed to that alias from anyone but the original site, you have receipts.

Things I tried to get right:
- 100% client-side. Zero network calls in the production code. CI enforces this with a grep.
- Auto-detects signup forms vs login forms (heuristic: URL keywords, password-field count, button text). Skips logins so you don't lock yourself out.
- Works around the "scammer strips the +tag" attack with two paths: Gmail dot-encoding (mathematically defeats stripping) or custom-domain mode (bulletproof, paired with free Cloudflare Email Routing).
- Local audit log of every signup — searchable, exportable to CSV.

It's not trying to replace SimpleLogin / addy.io / DDG Email Protection — those are great if you want a managed relay. whoknows is for people who want plus-addressing's privacy benefit with zero accounts and zero third-party servers in the mail path.

Source: https://github.com/redhasanh1/whoknows
Chrome Web Store: <link when live>

Feedback wanted, especially edge cases on detection.
```

### r/internetisbeautiful

**Title:**
```
whoknows — auto-fills signups with traceable email aliases so you can find out which website sold your address
```

**Body:** *(Reddit's policy: shorter is better here)*
```
Free, open source, zero account, zero servers — your alias log lives only in your browser.

Demo + source: https://github.com/redhasanh1/whoknows
```

### r/Showerthoughts (don't link the extension here — just plant the idea)

**Title:**
```
You can prove which website sold your email if you sign up with you+sitename@gmail.com instead of just you@gmail.com — gmail routes the +tagged version to your normal inbox, but spammers tend to keep the address verbatim when they leak.
```
*(No link in body — Showerthoughts mods nuke promotional posts. Just plant the seed; the curious will find whoknows via search.)*

### r/AskNetsec

**Title:**
```
Open source: a +addressing-aware browser extension to detect email leaks. Looking for security review of the heuristics.
```

**Body:**
```
Built whoknows — Chrome extension that auto-fills signup forms with you+sitename@gmail.com and keeps a local audit log so you can correlate later spam with specific signups.

Two security-relevant choices I'd love feedback on:

1. Signup-vs-login detection. We score the page on URL keywords, password-field count, button text, "already have an account?" prompts, and only auto-fill on confident signups. Login forms are skipped — never want to put a +tagged alias into a login flow.

2. Dot-encoding for Gmail to defeat the standard +tag-stripping attack. We hash the site name into bits and inject dots into the local-part. Even if a scammer strips +sitename, the dots remain a unique fingerprint per site. Source: src/lib/dotEncode.ts.

Source: https://github.com/redhasanh1/whoknows. Tear it apart.
```

---

## 3 — X / Twitter thread

Post the thread at the same time as Show HN.

### Tweet 1 (the hook)
```
You sign up to Spotify. Three months later, casino spam shows up. Was it Spotify that sold you out? Or one of their 40 partners? You can't tell. So I built whoknows — a Chrome extension that fixes this. 🧵
```

### Tweet 2 (the demo — attach the GIF/MP4 here)
```
Auto-fills every signup form with you+sitename@gmail.com. Mail still lands in your inbox normally — but every email *to that alias* is now traceable.

[demo GIF/MP4]
```

### Tweet 3 (the technical hook)
```
Plus-addressing has one weakness: a determined scammer can strip the +sitename with a regex. So whoknows also encodes the site as a unique dot pattern in your local-part — Gmail ignores dots, but they survive +tag stripping.
```

### Tweet 4 (privacy)
```
Zero network calls. Zero analytics. Zero accounts. Zero third-party server in the mail path. The CI pipeline literally greps the source for "fetch" and fails the build if it appears. Audit yourself.
```

### Tweet 5 (CTA)
```
Open source, MIT licensed.
GitHub: github.com/redhasanh1/whoknows
Web Store: <link>

Built it because I needed it. RT if you want it too.
```

---

## 4 — Awesome lists (silent passive traffic)

Submit PRs to these. They drive long-tail stars for years.

- **Awesome-Privacy** — https://github.com/Lissy93/awesome-privacy
- **Awesome-Privacy** (2nd one) — https://github.com/pluja/awesome-privacy
- **Awesome-Selfhosted** *(borderline, but try)* — https://github.com/awesome-selfhosted/awesome-selfhosted
- **Awesome-Chrome-Extensions** — https://github.com/themeselection/best-chrome-extensions
- **Awesome-Open-Source** — there are several; pick the most-starred

Use this PR template:

```
Adding whoknows under [Email Privacy / Anti-Tracking].

Description: A Chrome extension that auto-fills signup forms with traceable email aliases so users can trace which website leaked or sold their email. Zero network calls, zero accounts, zero relay servers — uses Gmail-native plus-addressing + dot-encoding. MIT licensed.

Repo: https://github.com/redhasanh1/whoknows
```

---

## 5 — Product Hunt (optional, ~3 days after Show HN)

Wait until you have ≥200 GitHub stars before launching on PH — it boosts your "maker score" and you get more featured slots.

Title:
```
whoknows — find out which website sold your email
```

Tagline (60 char):
```
Auto-tag every signup so spam is traceable. 100% client-side.
```

First comment:
```
Hey makers — I built whoknows because I was tired of getting marketing spam and not knowing which company leaked my email. It's the open-source, zero-account answer to "which signup actually leaks?" — and it works fully client-side, no relay servers like SimpleLogin or DuckDuckGo Email Protection.

If you've ever wondered who sold you out, this is for you. Feedback welcome.
```

---

## 6 — After-launch nurturing

Things to do in the week after launch:

- **Day 1**: respond to every HN/Reddit comment within 30 min for the first 4 hours
- **Day 2**: write a short "v0.1.1 fixes" release on GitHub addressing 2-3 of the launch-day complaints
- **Day 3**: post the dev-blog (see template below) on dev.to / your personal site
- **Day 7**: send a follow-up tweet with star count + "what's next"

### Dev-blog template

Title: *Building whoknows: a privacy Chrome extension with zero servers*

Outline:
1. The problem (email leaking)
2. Why existing solutions don't fit (relay friction)
3. The clever bits (dot-encoding for Gmail, signup detection heuristics)
4. The architecture (MV3, Shadow DOM badge, single-entry self-contained bundles)
5. The "no network calls" CI enforcement
6. Lessons learned
7. What's next

This drives long-tail Google traffic for months.
