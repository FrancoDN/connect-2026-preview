import { defineConfig } from 'vite'

// base './' → relative asset paths, safe for static hosting on Hostinger.
export default defineConfig({
  base: './',
  server: { port: Number(process.env.PORT) || 5173, strictPort: false, open: false },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    target: 'es2020'
  }
})
