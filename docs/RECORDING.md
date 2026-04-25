# Recording the demo video + screenshots

The README needs **one short hero video** and **three popup screenshots**. Total recording time: ~10 minutes once you have the extension loaded.

## Pre-recording prep (do this once)

1. Make sure you're running the latest build:
   ```powershell
   cd "C:\Documents In C local\Githib Hasan\whoknows"
   npm run build
   ```
   ⚠ Use **`npm run build`**, NOT `npx vite build` — only the npm script invokes the multi-entry script that produces self-contained per-script bundles. The plain `vite build` produces a broken chunked output.

2. Reload the extension in `chrome://extensions` (refresh icon on the whoknows card).

3. **Pre-populate a few sample signups** so the popup screenshots look realistic. Visit 5-8 sites and click the ⚡ badge on each (you don't have to actually submit the signup form):
   - https://news.ycombinator.com/login (the create-account form near the bottom)
   - https://x.com/i/flow/signup
   - https://signup.live.com
   - https://accounts.spotify.com/en/signup
   - https://github.com/signup
   - https://www.linkedin.com/signup
   - https://www.reddit.com/register

   Then in the popup, mark one of them as flagged (right-click the entry → "flag") so you have a leaked entry to show.

4. **Visual setup** for sharp recordings:
   - Set Chrome zoom to **110%** (`Ctrl + +` once)
   - Resize the Chrome window to **~1280×800** (use Win+Left/Right or just drag)
   - Switch to a clean theme — light desktop wallpaper, no clutter visible

---

## The hero video (~12 seconds)

Open Game Bar with **`Win + G`** → click the round record button (or press **`Win + Alt + R`** to start/stop directly).

**Beat sheet** — practice once before recording:

| Time   | What to do                                                                                  |
|:------:|---------------------------------------------------------------------------------------------|
| 0–2s   | Cursor on the email field of an empty signup form (use HN create-account form).              |
| 2–4s   | Field auto-fills with `you+ycombinator@gmail.com`. Toast appears bottom-right.               |
| 4–7s   | Click the ⚡ whoknows icon in the toolbar. Popup opens with your alias log.                 |
| 7–10s  | Click "Trace email" button (bottom of popup). Paste an alias. See "Exact match · …".         |
| 10–12s | Hold on the result. Stop recording.                                                          |

The MP4 lands in `Videos/Captures/` by default.

### Trim to exactly 12s

Either use the **Photos** app (open MP4 → "Edit & Create" → "Trim") or PowerShell with ffmpeg:
```powershell
ffmpeg -i input.mp4 -ss 00:00:00 -to 00:00:12 -c copy hero-demo.mp4
```

Move it into the repo:
```powershell
mv hero-demo.mp4 "C:\Documents In C local\Githib Hasan\whoknows\docs\assets\hero-demo.mp4"
```

### File size target

GitHub embeds MP4s up to 100 MB inline, but the README renders better when the file is small. Target: **1–3 MB**. If your trimmed MP4 is bigger:
```powershell
ffmpeg -i hero-demo.mp4 -vcodec libx264 -crf 28 -preset slow -vf "scale=1280:-2" hero-demo.compressed.mp4
mv hero-demo.compressed.mp4 hero-demo.mp4
```

---

## The screenshots (3 PNGs)

Use **`Win + Shift + S`** (Snipping Tool) → "Rectangular Snip". Capture only the popup, no surrounding Chrome chrome. The popup is **380 px × ~480 px** so a tight crop looks crisp.

| File                  | What to capture                                                                  |
|-----------------------|----------------------------------------------------------------------------------|
| `popup-aliases.png`   | Main alias list with 5-8 entries; one flagged red.                               |
| `popup-settings.png`  | Click ⚙️ to open settings; scroll so the "Alias mode" dropdown is visible.       |
| `popup-trace.png`     | Click "Trace email"; paste an alias; capture once "Exact match" badge is showing. |

After capturing, copy the PNGs from clipboard via Paint or Snipping Tool's save dialog → save into `docs/assets/`:

```powershell
# Verify all four assets exist:
ls "C:\Documents In C local\Githib Hasan\whoknows\docs\assets"
# Should show: hero-demo.mp4, popup-aliases.png, popup-settings.png, popup-trace.png
```

---

## Optional: also produce a GIF (for Reddit / HN posts)

GitHub renders MP4s natively, so you don't need a GIF for the README. But for `Show HN` and r/privacy posts, a GIF is shareable.

```powershell
cd "C:\Documents In C local\Githib Hasan\whoknows\docs\assets"

# Two-pass palette generation for high-quality GIF:
ffmpeg -i hero-demo.mp4 -vf "fps=12,scale=900:-1:flags=lanczos,palettegen=stats_mode=full" -y palette.png
ffmpeg -i hero-demo.mp4 -i palette.png -lavfi "fps=12,scale=900:-1:flags=lanczos [x]; [x][1:v] paletteuse=dither=bayer:bayer_scale=5" -y hero-demo.gif
rm palette.png
```

Target GIF size: 3–6 MB. If yours is bigger, drop `fps` to 10 or `scale` to 720.

---

## Commit the assets

```powershell
cd "C:\Documents In C local\Githib Hasan\whoknows"
git add docs/assets
git commit -m "Add demo video + popup screenshots"
git push
```

The README's "Demo & Screenshots" section already references these paths, so the moment they land on `main`, the GitHub README will render the visuals.

---

## After the assets are live, optionally swap the ASCII hero

The current README hero is an ASCII mock-up. Once `hero-demo.mp4` is committed, you can replace it with a real video embed by editing `README.md`:

Find this block at the very top of the README (the `<div align="center">` with the ASCII art) and replace the entire ASCII `<pre>`-style block (between the triple-backticks) with:

```html
<video src="docs/assets/hero-demo.mp4" controls width="720" autoplay muted loop>
  <a href="docs/assets/hero-demo.mp4">▶ Watch the demo</a>
</video>
```

Commit + push. README is now visually complete.
