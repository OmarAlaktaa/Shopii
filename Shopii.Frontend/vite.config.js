import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// The API has no CORS configuration, so the dev and preview servers proxy
// /api to the backend. VITE_API_BASE_URL can point at another host for a
// separately deployed API that allows this origin.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.VITE_DEV_API_TARGET || 'http://localhost:5287'

  const proxy = {
    '/api': {
      target,
      changeOrigin: true,
      secure: false,
    },
  }

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy,
    },
    preview: {
      port: 4173,
      proxy,
    },
  }
})
