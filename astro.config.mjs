import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://ethfi.xyz",
  output: "static",
  trailingSlash: "never",
  build: { format: "file", inlineStylesheets: "never" },
  // Keep every script an external file so the strict CSP (script-src 'self') holds.
  vite: { build: { assetsInlineLimit: 0 } },
});
