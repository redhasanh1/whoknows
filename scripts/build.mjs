// Build whoknows for MV3.
// MV3 content scripts cannot use ESM imports of separate chunk files. We get
// around that by doing 3 separate single-entry Vite builds with
// `inlineDynamicImports: true`, so each output script (`content.js`,
// `background.js`, `popup.js`) is fully self-contained.

import { build } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  copyFileSync,
  mkdirSync,
  existsSync,
  readdirSync,
  writeFileSync,
} from "node:fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT = path.resolve(ROOT, "dist");

const ALIAS = { "@": path.resolve(ROOT, "src") };

async function buildEntry(name, entry, opts = {}) {
  await build({
    root: ROOT,
    configFile: false,
    plugins: opts.react ? [react()] : [],
    resolve: { alias: ALIAS },
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    build: {
      outDir: OUT,
      emptyOutDir: false, // we cleared once at the top of run()
      target: "es2022",
      cssCodeSplit: false,
      lib: {
        entry,
        formats: ["es"],
        fileName: () => `${name}.js`,
        name,
      },
      rollupOptions: {
        // Lib mode bundles everything into the single output file.
        // popup needs React not externalized.
        external: [],
        output: {
          inlineDynamicImports: true,
          assetFileNames: (info) => {
            if (info.name?.endsWith(".css")) return "popup.css";
            return "assets/[name][extname]";
          },
        },
      },
    },
  });
}

function copyStatic() {
  if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });

  copyFileSync(
    path.resolve(ROOT, "manifest.json"),
    path.join(OUT, "manifest.json"),
  );

  const popupHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>whoknows</title>
    <link rel="stylesheet" href="./popup.css" />
  </head>
  <body class="bg-zinc-950 text-zinc-100">
    <div id="root"></div>
    <script type="module" src="./popup.js"></script>
  </body>
</html>`;
  writeFileSync(path.join(OUT, "popup.html"), popupHtml);

  const iconsSrc = path.resolve(ROOT, "public/icons");
  const iconsDst = path.join(OUT, "icons");
  if (existsSync(iconsSrc)) {
    mkdirSync(iconsDst, { recursive: true });
    for (const f of readdirSync(iconsSrc)) {
      copyFileSync(path.join(iconsSrc, f), path.join(iconsDst, f));
    }
  }
}

async function run() {
  // Reset dist once.
  if (existsSync(OUT)) {
    const { rmSync } = await import("node:fs");
    rmSync(OUT, { recursive: true, force: true });
  }
  mkdirSync(OUT, { recursive: true });

  // Build the three entry points, each fully self-contained.
  await buildEntry("background", path.resolve(ROOT, "src/background/service-worker.ts"));
  await buildEntry("content", path.resolve(ROOT, "src/content/content.ts"));
  await buildEntry("popup", path.resolve(ROOT, "src/popup/popup.tsx"), {
    react: true,
  });

  copyStatic();
  console.log("\n✔ whoknows extension built → dist/");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
