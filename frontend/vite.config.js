import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Configuración del proxy para desarrollo
    proxy: {
      // Cuando el frontend haga una petición a /api/...
      '/api': {
        target: 'http://localhost:3000', // ...envíala al servidor backend en el puerto 3000
        changeOrigin: true,
        secure: false,
      }
    }
  }
})