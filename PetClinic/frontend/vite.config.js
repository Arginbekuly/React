import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { offlineBuild } from './scripts/offlineBuild.js'

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), offlineBuild(loadEnv(mode, process.cwd()).VITE_API_URL || '/api/v1')],
  server: {
    port: 5174,
    strictPort: true
  },
  preview: {
    port: 5174,
    strictPort: true,
    proxy: {
      '/api': 'http://localhost:5000'
    }
  },
}))
