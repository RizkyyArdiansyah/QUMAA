import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom']
        }
      }
    }
  },
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api/auth': {
        target: process.env.VITE_API_AUTH?.replace('/api', '') || 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      },
    }
  },
  preview: {
    port: 4173,
    host: true
  }
})
