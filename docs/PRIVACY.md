# Privacy Policy — whoknows

*Last updated: April 2026*

**whoknows** does not collect, transmit, sell, share, or store your data on any server we control. There is no server. There is no analytics, no telemetry, no third-party SDK.

## What we collect

**Nothing.** Zero data leaves your device.

## What's stored on your device

The extension uses Chrome's `chrome.storage.local` API to keep the following on **your device only**:

- The base email address you provided during setup (e.g. `you@gmail.com`)
- A log of the email aliases you've used (`+sitename@`), the websites you used them at, and timestamps
- Your settings (auto-fill toggle, alias mode, custom domain if configured)

This data:
- Is **never transmitted** to any server, including ours.
- Is **not synced** to any Google account, cloud, or backup.
- Is **deleted automatically** when you uninstall the extension.

You can export your alias log to CSV at any time via the popup's "Export CSV" button. You can clear all data via the popup's settings → "Reset" button.

## Permissions explained

| Permission             | What it's used for                                                                       |
|------------------------|------------------------------------------------------------------------------------------|
| `storage`              | Save your base email and alias log on your device.                                        |
| `activeTab`            | Read the URL of the active tab to derive the site name (e.g. "spotify" from spotify.com). |
| `host_permissions: <all_urls>` | Run the content script on signup pages to detect email fields and offer the tagged alias.  |

The content script reads only the email-input fields and the tab's URL. It does not transmit page content, your input, or any URLs to any server. The full source is auditable at https://github.com/redhasanh1/whoknows.

## Third parties

There are none. The extension does not embed third-party SDKs, does not contact third-party servers, and does not load remote resources.

The "icons" rendered next to each site in the alias list are generated locally from a hash of the site name — no favicon proxy is used, so your signup history is never exposed to a third-party favicon service.

## Children's privacy

The extension is not directed at children under 13. We do not knowingly collect any personal information from children, because we do not collect any personal information at all.

## Changes to this policy

If a future version of whoknows ever introduces a network call (e.g. an opt-in integration with SimpleLogin or DuckDuckGo Email Protection), this policy will be updated and a clear changelog will be posted at https://github.com/redhasanh1/whoknows/releases.

## Contact

Questions or concerns: open an issue at https://github.com/redhasanh1/whoknows/issues.

---

## Audit it yourself

The privacy claim is enforceable, not just promised. The repo's CI pipeline (`.github/workflows/ci.yml`) runs:

```bash
grep -rE 'fetch\(|XMLHttpRequest|new Image|http://|https://' src/
```

If any production source file contains a network call, the build fails. Every commit on `main` has passed this check.
