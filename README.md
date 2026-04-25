# whoknows

> **Find out which website sold your email.**
> A Chrome extension that auto-fills signup forms with `you+sitename@gmail.com` so spam is traceable. No relay, no account, no subscription.

<p align="center">
  <em>⚡ click the badge → tagged alias is filled → see the leak when spam arrives</em>
</p>

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

## The pitch

You sign up for Spotify with `you@gmail.com`. Three months later you start getting casino spam. Was it Spotify that sold your email? Or one of the dozens of partners they shared it with? Without evidence, you can't tell — and there's no way to opt out.

**whoknows fixes that.** Every time you hit a signup form, it offers a one-click button that fills the email field with a tagged version of your address — `you+spotify@gmail.com`. Mail still lands in your normal inbox (Gmail's plus-addressing is built in), but every email *to that alias* is now traceable to the site you used it on. When a marketing campaign or a data broker emails the `+spotify` alias, you have proof: Spotify either leaked it, sold it, or got breached.

It's an old privacy trick. whoknows just makes it actually usable.

## How it works

1. **Install once.** Tell whoknows your real email (e.g. `you@gmail.com`). Stored in your browser's local storage. Never sent anywhere.
2. **Sign up to any site.** A small ⚡ badge appears next to the email field.
3. **Click it.** The field fills with `you+sitename@gmail.com`. The site name is auto-extracted from the URL.
4. **Override if you want.** Click the badge to change the tag before submitting.
5. **Forget about it.** Your alias log is saved locally. You'll see it again when you need to.
6. **Spam arrives.** Click the extension icon, search for the alias, mark the site as **leaked**. Now you have a list of every company that's misused your email — for life.

## Privacy

This extension makes **zero network calls.** None. Nothing.

- ✅ No analytics
- ✅ No telemetry
- ✅ No accounts
- ✅ No subscription
- ✅ No third-party server in the path
- ✅ No favicon proxy that leaks your signup history (we use local-only initial avatars)

Audit it yourself:
```bash
grep -rE "fetch\(|XMLHttpRequest|new Image|http://|https://" src/
```
Returns nothing in production code.

Your alias log is stored only in `chrome.storage.local`. It never leaves your device. Uninstall the extension and it's gone.

## Why not SimpleLogin / DuckDuckGo Email Protection / addy.io?

Those are great products — but they're **email relays**. Your email becomes `xyz@simplelogin.com` (or `@duck.com`, etc.) and your real Gmail bounces through their servers. That means:
- Their server is in your delivery path. If it goes down, you don't get mail.
- They can read your incoming mail (they say they don't — but they technically can).
- Premium tiers cost money for unlimited aliases.
- You need an account on a third party.

**whoknows uses Gmail's own native plus-addressing feature.** Your real Gmail handles delivery directly. No third party touches your mail. No account anywhere. Free forever.

The trade-off: plus-addressing is *visible* — savvy marketers can strip the `+sitename` to recover your base email. Relay services hide that. Pick whichever trade-off you prefer; whoknows isn't trying to replace those services, just give you a zero-friction option for everyday signups.

## Supported email providers

| Provider | Tag separator | Notes |
|---|:-:|---|
| Gmail / Googlemail | `+` | Fully supported |
| Outlook / Hotmail / Live | `+` | Microsoft signup forms sometimes reject `+` — fall back to plain email |
| Yahoo | `-` | Auto-detected; uses `-` not `+` |
| Proton Mail | `+` | Fully supported |
| iCloud | `+` | Fully supported |
| FastMail | `+` | Fully supported |
| Other / custom domains | `+` | Most mail servers honor `+`. Test once before relying on it. |

## Install

### From source

```bash
git clone https://github.com/redhasanh1/whoknows.git
cd whoknows
npm install
npm run build
```

Then in Chrome (or any Chromium browser — Edge / Brave / Arc / Opera):
1. Open `chrome://extensions`
2. Toggle **Developer mode** on (top right)
3. Click **Load unpacked**
4. Pick the `dist/` folder
5. Pin the extension to your toolbar

### From Chrome Web Store

*Coming soon — pending review.*

## Usage tips

- **Add a Gmail filter** to auto-label tagged mail. Go to Gmail → Settings → Filters → Create:
  - To: `you+*@gmail.com` → apply label `via-whoknows`
  - Now you can see at a glance which mail came in via a tagged alias.
- **When a site rejects `+`**: some signup forms have overzealous validation. The badge will warn you; just submit without the tag. The site name is logged anyway, marked "no-tag."
- **When a site silently strips `+`**: there's no way to detect this client-side. Worth assuming any major US bank or hospital signup is doing this.

## Roadmap

- [x] v0.1 — auto-detect inputs, tagged-alias badge, local log, CSV export
- [ ] v0.2 — bulk re-tag (you used the same email across 50 sites; this lets you migrate)
- [ ] v0.3 — Firefox / Edge listings
- [ ] v0.4 — Optional Gmail API integration: scan inbox, count senders per alias, show "this alias is now receiving mail from 5 senders other than Spotify — likely leaked"
- [ ] v0.5 — Public anonymized leak leaderboard (opt-in, hashed): "users have flagged Site X as leaking 4,212 times"

## How it's built

- **TypeScript + Vite + React** (popup) + vanilla DOM (content script, kept tiny: 8 KB gzipped)
- **Manifest V3 Chrome extension**
- **Tailwind CSS** for the popup, **Shadow DOM** for the in-page badge (style isolation from any host site)
- **No backend, no APIs, no analytics**
- 26 unit tests covering hostname → tag extraction edge cases (ccTLDs, multi-part suffixes, hyphenated brands, etc.) and provider detection.

```
src/
├── lib/                # pure functions (tag, provider, storage, csv) — fully unit-tested
├── content/            # detection heuristics + Shadow DOM badge
├── background/         # MV3 service worker (message routing)
└── popup/              # the trace-back UI (React + Tailwind)
```

## Contributing

PRs welcome. Things that'd help most:
- Real-world signup-form fixtures for the detection test suite (`tests/detect.test.ts`). Save the HTML of a signup form that confuses whoknows; submit a PR with the fixture + expected behavior.
- Localizations for the popup.
- Better detection heuristics — there's a long tail of weird forms.

```bash
npm test          # unit tests
npm run build     # production build → dist/
```

## License

MIT — see [LICENSE](LICENSE).

---

<sub>Built by [Hasan Iqbal](https://github.com/redhasanh1). The trick is older than HTML. The tool is new.</sub>
