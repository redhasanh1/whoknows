import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import {
  copyFileSync,
  mkdirSync,
  existsSync,
  readdirSync,
  writeFileSync,
} from "node:fs";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "whoknows-extension-static",
      // Copy manifest, popup HTML, and icons after the build.
      closeBundle() {
        const out = path.resolve(__dirname, "dist");
        if (!existsSync(out)) mkdirSync(out, { recursive: true });

        copyFileSync(
          path.resolve(__dirname, "manifest.json"),
          path.join(out, "manifest.json"),
        );

        // Rewrite popup.html to point at the built JS file (Vite renamed entry).
        const built = readdirSync(out);
        const popupJs = built.find(
          (f) => f.startsWith("popup") && f.endsWith(".js"),
        );
        const popupHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>whoknows</title>
    <style>${'@import url("./popup.css");'}</style>
  </head>
  <body class="bg-zinc-950 text-zinc-100">
    <div id="root"></div>
    <script type="module" src="./${popupJs ?? "popup.js"}"></script>
  </body>
</html>`;
        writeFileSync(path.join(out, "popup.html"), popupHtml);

        const iconsSrc = path.resolve(__dirname, "public/icons");
        const iconsDst = path.join(out, "icons");
        if (existsSync(iconsSrc)) {
          mkdirSync(iconsDst, { recursive: true });
          for (const f of readdirSync(iconsSrc)) {
            copyFileSync(
              path.join(iconsSrc, f),
              path.join(iconsDst, f),
            );
          }
        }
      },
    },
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    target: "es2022",
    cssCodeSplit: false,
    rollupOptions: {
      input: {
        background: path.resolve(__dirname, "src/background/service-worker.ts"),
        content: path.resolve(__dirname, "src/content/content.ts"),
        popup: path.resolve(__dirname, "src/popup/popup.tsx"),
      },
      output: {
        entryFileNames: "[name].js",
        chunkFileNames: "chunks/[name]-[hash].js",
        assetFileNames: (info) => {
          if (info.name?.endsWith(".css")) return "popup.css";
          return "assets/[name]-[hash][extname]";
        },
        format: "es",
      },
    },
  },
});
