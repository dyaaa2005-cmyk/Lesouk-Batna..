import { defineConfig } from "vite";

// GitHub Pages serves project sites from /REPO-NAME/; Vercel and local use /
const rawBase = (process.env.BASE_PATH || "").trim();
export default defineConfig({
  base: rawBase.startsWith("/") ? rawBase.replace(/\/$/, "") + "/" : "/",
  server: {
    host: "0.0.0.0",
    port: 3000,
    allowedHosts: true,
  },
});
