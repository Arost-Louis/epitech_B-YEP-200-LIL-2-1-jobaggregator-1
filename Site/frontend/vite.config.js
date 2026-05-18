import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'


export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  server: {
    host: true,
    port: process.env.FRONTEND_PORT,
    strictPort: true,
    allowedHosts: ['job-epi.tsora.fr'],
    watch: {
      usePolling: true,
    },
    hmr: {
      clientPort: process.env.FRONTEND_PORT,
    },
  }
})
