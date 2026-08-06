import { defineConfig } from 'vite'

// base './' → relative asset paths, safe for static hosting on Hostinger.
export default defineConfig({
  // './' → works at a domain root (Hostinger). Set BASE_PATH=/repo/ for
  // GitHub Pages previews, which serve the site from a subdirectory.
  base: process.env.BASE_PATH || './',
  server: { port: Number(process.env.PORT) || 5173, strictPort: false, open: false },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    target: 'es2020'
  }
})
