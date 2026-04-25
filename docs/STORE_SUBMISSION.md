# Chrome Web Store submission — checklist + ready-to-paste copy

Total time: ~45 minutes once your screenshots are recorded. **You will need a $5 one-time Chrome Web Store developer fee** to publish — that's the only out-of-pocket cost.

## 1 — Developer account ($5 one-time)

Go to https://chrome.google.com/webstore/devconsole/ → sign in with the Google account you want to publish under (recommend creating `redhasanh1.dev@gmail.com` if you don't want to mix with your personal account, but using your existing account is fine).

Pay the **$5 one-time registration fee**. This unlocks publishing for unlimited extensions for life.

## 2 — Build the upload zip

```powershell
cd "C:\Documents In C local\Githib Hasan\whoknows"
npm run pack
```

That produces **`whoknows.zip`** in the project root (script we added in this PR). It's the `dist/` folder zipped, which is exactly what the Web Store wants.

## 3 — Create a new item in the Web Store dev console

Dev console → **Items** → **New Item** → upload `whoknows.zip` → click **Upload**.

Wait ~30 seconds for the parser to finish. Then you'll get a form with these tabs to fill in. **Copy-paste from below.**

---

## 4 — Listing copy (paste these into the matching fields)

### Item name (45 char max)
```
whoknows — find out who sold your email
```
*39 chars. ✓*

### Short description / Summary (132 char max)
```
Auto-fills signups with traceable email aliases so you can prove which website leaked or sold your address. 100% client-side.
```
*131 chars. ✓*

### Detailed description (paste as-is)
```
Find out which website sold your email.

whoknows auto-fills every signup form with a tagged version of your email — like you+spotify@gmail.com — so when spam shows up later, you can trace it back to the exact site that leaked or sold your address.

✦ Auto-detects signup forms vs login forms. Skips logins automatically so you never get locked out.
✦ One-click manual override: click the ⚡ badge to change the tag before submitting.
✦ Three alias modes:
   • Plus-tagging — works on every provider that supports it (Gmail, Outlook, Yahoo, Proton, iCloud).
   • Gmail dot-encoding — survives a scammer who strips the +sitename portion. The dot pattern in the local-part is a unique fingerprint per site.
   • Custom domain mode — bulletproof. Pair with free Cloudflare Email Routing for unstrippable per-site aliases.
✦ Trace-an-email tool: paste a sus email's "to:" address into the popup; whoknows tells you which signup it came from, even after +tag stripping.
✦ Local alias log: searchable, sortable, flag-as-leaked, add notes, export to CSV.

Why this exists
You sign up for Spotify with you@gmail.com. Three months later, casino spam starts showing up. Was it Spotify? Or one of their forty marketing partners? Or a breach you never heard of? Without a tag, you have no way to tell — and no leverage to opt out. whoknows fixes that.

Privacy
Zero network calls. No analytics. No telemetry. No accounts. No subscription. No third-party server in your mail path. Your alias log lives only in chrome.storage.local — uninstall the extension and it's gone. Audit the source: github.com/redhasanh1/whoknows.

This is the open-source, zero-account, zero-relay alternative to SimpleLogin / DuckDuckGo Email Protection / addy.io.

MIT licensed. github.com/redhasanh1/whoknows
```

### Category
**Productivity** *(if "Privacy" subcategory exists, pick that)*

### Language
**English (United States)**

---

## 5 — Privacy practices tab

Permissions are listed automatically from `manifest.json`. For each, paste the justification:

### Single purpose
```
Auto-fill email signup fields with a per-site tagged alias (e.g. you+spotify@gmail.com) so users can trace which website leaked or sold their email address. The extension also keeps a local log of these aliases for the user's reference.
```

### Permission justifications

#### `storage`
```
Stores the user's base email address and the local log of created aliases (which site, which tag, when). Both are kept in chrome.storage.local on the user's device. Nothing is sent off-device.
```

#### `activeTab`
```
Used to read the URL of the active tab so the extension can derive the site name (e.g. "spotify" from spotify.com) when the user signs up. The URL is read locally in the content script and is never transmitted.
```

#### `host_permissions: <all_urls>`
```
The content script must run on every site the user might sign up to in order to detect the email field and offer the tagged-alias badge. The content script does not transmit page content, URLs, or any other data off the user's device.
```

### Data usage disclosures

For every checkbox in this section, the answer is **No / Does not collect**:

- ☐ Personally identifiable information — **No**
- ☐ Health information — **No**
- ☐ Financial info — **No**
- ☐ Authentication info — **No**
- ☐ Personal communications — **No**
- ☐ Location — **No**
- ☐ Web history — **No**
- ☐ User activity — **No**
- ☐ Website content — **No**

### Data usage certifications (check all)

- ☑ I do not sell or transfer user data to third parties, outside of the approved use cases.
- ☑ I do not use or transfer user data for purposes that are unrelated to my item's single purpose.
- ☑ I do not use or transfer user data to determine creditworthiness or for lending purposes.

### Privacy policy URL

You'll need this URL to be publicly hosted before submission. Two easy options:

**Option A — GitHub Pages (free, recommended)**
1. Open https://github.com/redhasanh1/whoknows/settings/pages
2. **Source:** Deploy from a branch
3. **Branch:** `main` / **folder:** `/docs`
4. Save → wait ~60 seconds
5. Your privacy policy will be live at: `https://redhasanh1.github.io/whoknows/PRIVACY.html` *(after we add the file in this PR)*

**Option B — Just point at the GitHub blob**
Paste this URL — works without enabling Pages:
```
https://github.com/redhasanh1/whoknows/blob/main/docs/PRIVACY.md
```

Pages is cleaner; the blob URL works in a pinch.

---

## 6 — Visuals tab

This is the part that requires you to have already recorded the screenshots from `docs/RECORDING.md`. Required:

### Store icon
Already in your zip: `dist/icons/icon128.png`. Auto-detected.

### Screenshots (at least 1, max 5)
Required size: **1280×800 or 640×400**.

The popup is 380×480. So crop the popup screenshot, then paste it onto a 1280×800 canvas with the popup centered on a clean violet/dark background. Easiest in Photoshop / Photopea / Figma.

Or — use `docs/RECORDING.md`'s visual setup, but record a Chrome window with the popup *open* on top (Chrome will auto-resize the area to fit), and screenshot the whole thing. That gets you the right dimensions without compositing.

Recommended set of 3:
1. Hero — popup open over a real signup page being auto-filled
2. Alias list — the trace-back UI with several entries
3. Settings — alias mode dropdown showing the three modes

### Promotional images (optional but boost discoverability)
- **Small promo tile** (440×280) — lets you appear in "Editor's picks" / search results with a banner
- **Marquee promo** (1400×560) — required only if Google wants to feature you on the home page

Skip these for v0.1. Add later once you have HN traction.

---

## 7 — Distribution tab

- **Visibility:** Public
- **Distribution:** Everywhere
- **Pricing:** Free

---

## 8 — Submit for review

Click **Submit for review**. Google's review takes **anywhere from a few hours to ~7 days**. Privacy-focused extensions with `<all_urls>` host permissions sometimes trigger a longer review — be patient and don't resubmit unless they explicitly ask you to.

You'll get an email when it's approved.

---

## 9 — When the email arrives

1. Pin the live URL: `https://chromewebstore.google.com/detail/<your-id>`
2. Update the README's "Install" section to link to the Web Store install
3. Tell people: see [`docs/MARKETING.md`](MARKETING.md) for the launch playbook

---

## Common reasons Google rejects extensions (avoid these)

| Issue                                              | Are we okay?                                                                 |
|----------------------------------------------------|------------------------------------------------------------------------------|
| Permissions not justified                          | ✅ All three justifications written above                                    |
| Single purpose violation                           | ✅ Single, clearly stated purpose                                            |
| Data collection without disclosure                 | ✅ We collect zero, disclosed                                                |
| Misleading description                             | ✅ Description matches what the extension actually does                      |
| Excessive `<all_urls>`                             | ⚠ Justified but watch for: review may ask for more detail. We have it.      |
| Unrelated content scripts on every page            | ⚠ Our content script is single-purpose (email-field detection only).        |
| Plagiarism / unverified branding                   | ✅ Original code, original name                                              |
| Unpolished UI / placeholder strings                | ✅ Popup is fully designed                                                   |

If rejected, the email tells you exactly which clause was violated. Fix, increment `version` in `manifest.json` (e.g. `0.1.0` → `0.1.1`), re-pack, re-upload.

---

## Quick reference

- Web Store dev console: https://chrome.google.com/webstore/devconsole/
- Documentation: https://developer.chrome.com/docs/webstore/publish
- Permission docs: https://developer.chrome.com/docs/extensions/reference/permissions-list
- Review status email: comes to the Google account you registered with
