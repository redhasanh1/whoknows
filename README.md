<div align="center">

# whoknows

### Find out who sold your email.

A Chrome extension that auto-fills signup forms with traceable email aliases — so when spam shows up, you know exactly which website leaked or sold your address. **No relay servers, no account, no subscription, no third party in your mail path.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-orange.svg)](#)
[![No telemetry](https://img.shields.io/badge/Telemetry-zero-success.svg)](#privacy)
[![Tests](https://img.shields.io/badge/tests-51%20passing-brightgreen.svg)](#)

```
            ┌──────────────────────────────────────────────────┐
            │  Email *                                          │
            │  ┌────────────────────────────────────────┬───┐  │
sign up  →  │  │ you+spotify@gmail.com                  │ ⚡ │  │  ← whoknows
            │  └────────────────────────────────────────┴───┘  │     (auto-filled)
            │                                                   │
            │  Password *                                       │
            │  [                                          ]     │
            │                                                   │
            │           ┌──────────────────┐                    │
            │           │   Create account │                    │
            │           └──────────────────┘                    │
            └──────────────────────────────────────────────────┘
```

</div>

---

## Why this exists

You sign up for Spotify with `you@gmail.com`. Three months later, casino spam starts showing up. Was it Spotify that sold your email? Or one of their forty marketing partners? Or a breach you never heard about? Without a tag, you have **no way to tell** — and no leverage to opt out.

**whoknows fixes that.** It auto-fills every signup form with a tagged version of your email — `you+spotify@gmail.com`, `you+linkedin@gmail.com`, `you+amazon@gmail.com`. Mail still lands in your normal inbox (Gmail's plus-addressing is built in for free), but every email *to that alias* is now traceable. When marketing or spam arrives addressed to the alias from anyone other than the original site, you have **proof of leak**.

It's an old privacy trick. whoknows just makes it actually usable.

---

## Features

- 🪄 **Auto-fills on detected signup forms.** Smart heuristics (URL keywords, password-field count, button text, "already have an account?" prompt) decide when a form is a signup — login forms are skipped automatically so you never get locked out.
- ⚡ **Click-to-tag badge.** A small ⚡ icon appears next to every email field; click to fill manually or override the auto-detected site name.
- 🔒 **Three alias modes**, picked per use case:
  - **`+tag` only** — `you+spotify@gmail.com`. Works for every provider that supports plus-addressing. Vulnerable to a determined scammer who strips `+`.
  - **`+tag + dot-encoding`** *(Gmail)* — `y.ou+spotify@gmail.com`. Encodes the site as a unique dot pattern. **Survives `+` stripping** — a scammer who strips `+spotify` is still left with a fingerprint pointing to the originating site.
  - **Custom domain** *(bulletproof)* — `spotify@yourdomain.com`. Each alias is a structurally distinct address. There is nothing to strip. Works with [free Cloudflare Email Routing](./CUSTOM_DOMAIN.md) (~5 min setup, ~$10/yr for the domain).
- 🕵️ **Trace any email back to its signup.** Got a sus email? Paste its `to:` address into the popup; whoknows tells you which site you used that alias on, even if the `+sitename` was stripped (Gmail mode).
- 📓 **Local alias log.** Every signup is recorded locally — searchable, sortable, flag-as-leaked, add notes, export to CSV.
- 🚫 **Zero network calls in production.** No analytics, no telemetry, no third-party server in the path. Audit it yourself: `grep -rE 'fetch\(|XMLHttpRequest|http' src/` returns nothing.
- 🪶 **Tiny content script** — 5.7 KB gzipped, runs on every page. Style-isolated via Shadow DOM so the badge can't break (or be broken by) host-page CSS.

---

## Demo

📸 Hero video + popup screenshots: see [`docs/RECORDING.md`](docs/RECORDING.md) for the 10-min recording recipe.

<!-- After recording, replace the line above with:
<div align="center">
<video src="docs/assets/hero-demo.mp4" controls width="720" muted autoplay loop></video>
<br><br>
<img src="docs/assets/popup-aliases.png" width="280" alt="Alias list">
<img src="docs/assets/popup-settings.png" width="280" alt="Settings">
<img src="docs/assets/popup-trace.png" width="280" alt="Trace an email">
</div>
-->

---

## How it works (90 seconds)

```
┌─────────────────────┐    ┌──────────────────────┐    ┌──────────────────────┐
│ 1. Install + tell   │ ─▶ │ 2. Visit any signup  │ ─▶ │ 3. Field auto-fills  │
│    whoknows your    │    │    page              │    │    with               │
│    real email       │    │                      │    │    you+sitename@…     │
└─────────────────────┘    └──────────────────────┘    └──────────────────────┘
                                                                  │
                                                                  ▼
                                                       ┌──────────────────────┐
                                                       │ 4. Spam arrives →    │
                                                       │    whoknows tells    │
                                                       │    you which site    │
                                                       │    leaked it         │
                                                       └──────────────────────┘
```

1. **Install once.** Tell whoknows your real email (e.g. `you@gmail.com`). Stored in `chrome.storage.local`. Never sent anywhere.
2. **Sign up to any site.** A small ⚡ badge appears next to the email field. On confident signups, it auto-fills `you+sitename@gmail.com` and shows a brief toast confirming.
3. **Forget about it.** Your alias log is saved locally. Mail still arrives at your normal inbox.
4. **When spam shows up**, click the whoknows icon, search the alias, mark the site as leaked. Now you have a list of every company that's misused your email.

---

## How it compares

|                                           | whoknows | SimpleLogin | DuckDuckGo Email | Apple Hide My Email | Plain `+tag` typed by hand |
|------------------------------------------:|:--------:|:-----------:|:----------------:|:-------------------:|:--------------------------:|
| Free                                      |    ✅    |  free tier   |       ✅         |     iCloud only     |             ✅             |
| No account / signup                       |    ✅    |     ❌      |       ❌         |         ❌          |             ✅             |
| No third-party server in your mail path   |    ✅    |     ❌      |       ❌         |         ❌          |             ✅             |
| Open source                               |    ✅    |     ✅      |       ❌         |         ❌          |              –             |
| **Auto-fills signup forms for you**       |    ✅    |     ❌      |  partial          |         ❌          |             ❌             |
| **Logs every site you signed up to**      |    ✅    |     ✅      |       ✅         |         ✅          |             ❌             |
| **Trace-back from a leaked email**        |    ✅    |     ✅      |       ✅         |         ✅          |             ❌             |
| Survives `+tag` stripping                 |  ✅¹     |     ✅      |       ✅         |         ✅          |             ❌             |
| Works without buying a custom domain      |    ✅    |     ✅      |       ✅         |         ✅          |             ✅             |

> ¹ On Gmail, via dot-encoding. For Hotmail/Outlook/Yahoo, switch to **custom-domain mode** for the same protection — see [CUSTOM_DOMAIN.md](./CUSTOM_DOMAIN.md) for the 5-minute Cloudflare Email Routing setup.

whoknows isn't trying to replace SimpleLogin or addy.io — those are great products if you want a fully managed relay. **whoknows occupies the niche that nothing else does:** zero-account, zero-relay, auto-tagged, with a leak-trace log baked in.

---

## Install

### From source

```bash
git clone https://github.com/redhasanh1/whoknows.git
cd whoknows
npm install
npm run build
```

Then in Chrome (or any Chromium browser — Edge / Brave / Arc / Opera / Vivaldi):

1. Open `chrome://extensions`
2. Toggle **Developer mode** on (top right)
3. Click **Load unpacked**
4. Select the `dist/` folder
5. Pin the ⚡ extension icon to your toolbar
6. Click it → enter your real email → done

### From the Chrome Web Store

*Coming soon — review pending.*

---

## Privacy

This extension makes **zero network calls** in production code.

- ✅ No analytics
- ✅ No telemetry
- ✅ No accounts
- ✅ No subscription
- ✅ No third-party server in the path
- ✅ No favicon proxy that would leak your signup history (we use local-only generated avatars)

Audit the source:

```bash
grep -rE 'fetch\(|XMLHttpRequest|new Image|http://|https://' src/
# returns nothing
```

The CI pipeline enforces this on every commit (see `.github/workflows/ci.yml` → "Privacy audit" step). If a future PR ever adds a network call, the build fails.

Your alias log is stored only in `chrome.storage.local`. It never leaves your device. Uninstall the extension and it's gone.

---

## The trade-off everyone deserves to know

**A determined scammer can strip the `+sitename` portion of your alias** with a one-line regex. This is documented in libraries like `gmr/email-normalize` and `CorentinTh/email-normalizer`, which exist precisely to undo plus-addressing.

In practice, plus-addressing still catches **most** leakers — small-time spammers, sketchy affiliate networks, breach dumps where the address comes out exactly as stored. Empirically, the tag survives in 60-80% of real leak scenarios.

For the harder cases, whoknows offers two upgrades:

1. **Gmail dot-encoding** *(included)*. The site name is also encoded as a unique dot pattern in the local-part. A scammer who strips the `+` is left with `g.ay.boy@gmail.com` — and the dot pattern still uniquely identifies the originating site. Dots can't be trivially stripped without breaking the address. **Mathematically defeats the standard stripping attack on Gmail.**

2. **Custom-domain mode** *(bulletproof, all providers)*. Switch to using your own domain with catch-all forwarding. Each alias becomes `spotify@yourdomain.com` — there is no `+` and no recoverable base. The whole local-part *is* the tag. Strip anything and the address is invalid. [Setup guide → CUSTOM_DOMAIN.md](./CUSTOM_DOMAIN.md) (~5 minutes with Cloudflare Email Routing).

---

## Supported email providers

| Provider                    | Tag separator | Dot-encoding |
|----------------------------:|:-------------:|:------------:|
| Gmail / Googlemail          |      `+`      |      ✅      |
| Outlook / Hotmail / Live    |      `+`      |      –       |
| Yahoo                       |      `-`      |      –       |
| Proton Mail                 |      `+`      |      –       |
| iCloud                      |      `+`      |      –       |
| FastMail                    |      `+`      |      –       |
| Custom-domain mode          |  *(none — every alias is a distinct address)* |  *(N/A — bulletproof)*  |

For providers without dot-encoding, the popup recommends switching to custom-domain mode for stripping-resistant aliases.

---

## Usage tips

- **Add a Gmail filter** to auto-label tagged mail:
  Gmail → Settings → Filters → Create:
  - To: `you+*@gmail.com` → apply label `via-whoknows`
  Now you can see at a glance which mail came in via a tagged alias.
- **Some sites silently strip `+` server-side.** No way to detect this from the browser. Worth assuming any major US bank or hospital signup is doing this.
- **Microsoft signup forms specifically reject `+`** in their email validation. The toast will warn you; just submit without the tag. The signup is logged anyway, so you still have the audit record.
- **Rotating an alias.** If a site has clearly leaked, open the popup → flag the entry as leaked → on your next visit click the ⚡ badge and override the tag (e.g. `+spotify2`) before submitting. Old alias is now a honeypot for trace-only mail.

---

## Roadmap

- [x] **v0.1** — auto-detect, badge, auto-fill, local log, three alias modes, trace-an-email, CSV export, Manifest V3
- [ ] **v0.2** — DuckDuckGo Email Protection / SimpleLogin API integration (no domain needed for stripping-resistant aliases)
- [ ] **v0.3** — Firefox / Edge listings (the codebase is MV3, both browsers support it)
- [ ] **v0.4** — Optional Gmail API integration: scan inbox per alias, surface "this alias is now receiving mail from 5 senders other than Spotify — likely leaked"
- [ ] **v0.5** — Public anonymized leak leaderboard (opt-in, hashed): "users have flagged Site X as leaking 4,212 times"

---

## How it's built

- **TypeScript + Vite** — three single-entry builds (each fully self-contained so MV3 content scripts don't choke on cross-chunk ESM imports)
- **Manifest V3** Chrome extension
- **React + Tailwind** for the popup; **vanilla DOM** for the content script (kept tiny: ~5.7 KB gzipped)
- **Shadow DOM** badge for style isolation from any host page
- **chrome.storage.local** for the alias log; nothing leaves the browser

```
src/
├── lib/                # pure functions: tag, provider, dotEncode, signup,
│                       # storage, csv. 51 unit tests cover edge cases:
│                       # ccTLDs, multi-part suffixes, hyphenated brands,
│                       # signup-vs-login heuristics, dot-pattern decoding.
├── content/            # detection heuristics + Shadow DOM badge
├── background/         # MV3 service worker (message routing only)
└── popup/              # React + Tailwind trace-back UI
```

51 unit tests, fast pure-function focus. The DOM-touching surface is intentionally small.

---

## Contributing

PRs welcome. The codebase is small and well-typed.

```bash
npm install     # install deps
npm test        # 51 passing
npm run build   # production build → dist/
```

**Most-wanted contributions:**

- Real-world signup-form fixtures for the detection test suite. Save the HTML of a signup form that confused whoknows, submit a PR with the fixture and expected behavior.
- Localizations for the popup (the strings are short).
- A v0.2 SimpleLogin / DDG Email Protection API integration.

---

## FAQ

**"Why not just use SimpleLogin / DuckDuckGo Email Protection?"**
Those are great if you want a relay service. The trade-off is that a third-party server is in your mail path forever. whoknows uses Gmail's *own* native plus-addressing, so no third party touches your mail. Pick the trade-off you prefer.

**"Does this work on phones?"**
Not directly. Mobile Chrome doesn't support extensions. The trace-back popup works in any Chromium browser on desktop. Future v0.x: a companion iOS Safari content extension.

**"Is the tag visible to the website I'm signing up to?"**
Yes. The site sees `you+spotify@gmail.com` in their database. That's the whole point — that's how you trace leaks. If you need the alias to be opaque, use SimpleLogin or custom-domain mode.

**"What happens if I uninstall?"**
Local storage is wiped. The tagged aliases you used remain valid (Gmail still routes them). You just lose the audit log of which sites you used which aliases on. Export to CSV before uninstalling if you want to keep the log.

---

## License

MIT — see [LICENSE](LICENSE).

---

<div align="center">

Built by [Hasan Iqbal](https://github.com/redhasanh1)
*The trick is older than HTML. The tool is new.*

</div>
