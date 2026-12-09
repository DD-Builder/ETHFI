import { defineConfig } from "astro/config";
export default defineConfig({
  site: "https://ethfi.xyz",
  output: "static",
  trailingSlash: "never",
  build: { format: "file" },
});
