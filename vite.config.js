import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Charge les variables du .env (le '' permet de charger aussi celles sans préfixe VITE_)
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      react()
    ],
    server: {
      headers: {
        "Cross-Origin-Opener-Policy": "same-origin-allow-popups", // Doit être ceci
        // et non "same-origin" tout court
      },
      proxy: {
        // On garde votre proxy indispensable pour le backend Spring Boot
        '/api': {
          target: env.VITE_API_URL,
          changeOrigin: true,
          secure: false,
        }
      }
    }
  }
})