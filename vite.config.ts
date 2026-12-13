import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// In development, /api is served by PHP's built-in server (see README).
// In production on cPanel, Apache serves dist/ and dist/api/ from public_html.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: process.env.PHP_API_URL ?? 'http://127.0.0.1:8080',
        changeOrigin: false,
      },
    },
  },
})
