import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import tailwindcss from "@tailwindcss/vite";
import obfuscator from 'vite-plugin-javascript-obfuscator';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    obfuscator({
      ...( {
        compact: true,
        controlFlowFlattening: true,
        deadCodeInjection: false,
      } as any ),
    }),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "auto",
      devOptions: {
        enabled: true, // Enables PWA support during development
        suppressWarnings: true, // Hide dev-mode Workbox glob warnings when no assets are present
      },
      // Ensure navigation fallback so SPA routes (e.g. /login, /signup) are served
      // with the index.html shell when running as an installed PWA or offline.
      workbox: {
        // fallback to index.html for navigation requests
        navigateFallback: '/index.html',
        // allow fallback for all navigation requests except API calls
        navigateFallbackDenylist: [/^\/api\//],
      },
      manifest: {
        name: "Nest Ledger",
        short_name: "NestLedger",
        start_url: "/",
        display: "standalone",
        background_color: "#ffffff",
        theme_color: "#1c3829",
       icons: [
  {
    src: "/favicon-32x32.png",
    sizes: "32x32",
    type: "image/png",
  },
  {
    src: "/apple-touch-icon.png",
    sizes: "180x180",
    type: "image/png",
  },
  {
    src: "/pwa-192.png",
    sizes: "192x192",
    type: "image/png",
    purpose: "any",
  },
  {
    src: "/notification-icon-192.png",
    sizes: "192x192",
    type: "image/png",
    purpose: "any",
  },
  {
    src: "/pwa-512.png",
    sizes: "512x512",
    type: "image/png",
    purpose: "any",
  },
  {
    src: "/maskable-512.png",
    sizes: "512x512",
    type: "image/png",
    purpose: "maskable",
  },
],
      },
    }),
  ],
  build: {
    sourcemap: false, // Disables generation of .map files in production
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
