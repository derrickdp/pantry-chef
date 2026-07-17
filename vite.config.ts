import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Points at `netlify functions:serve` (default port 9999) when running
// `vite` directly. If you use `netlify dev` instead, it proxies this for
// you automatically and this block is ignored.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/.netlify/functions": "http://localhost:9999",
    },
  },
});
