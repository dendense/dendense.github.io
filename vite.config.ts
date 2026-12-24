import path from "node:path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

// User site: dendense.github.io is served from the domain root.
export default defineConfig({
  base: "/",
  plugins: [
    react(),
    tailwindcss(),
    {
      // Hold the first paint until the page has rendered, so the transition
      // between pages never shows a blank frame. Vite drops the attribute from HTML.
      name: "blocking-render",
      transformIndexHtml: {
        order: "post",
        handler: (html) => html.replace('<script type="module" crossorigin', '<script type="module" blocking="render" crossorigin'),
      },
    },
  ],
  // Static pages, no client router: each one has a real URL on GitHub Pages.
  build: {
    // Keep the many small Japanese font slices as files, so only the ones in use are loaded.
    assetsInlineLimit: 0,
    rollupOptions: {
      input: ["index.html", "projects/index.html", "vision/index.html", "services/index.html", "contact/index.html"],
    },
  },
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
})
