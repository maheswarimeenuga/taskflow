import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,           // Force port 5174
    host: true,           // Allow external connections
    open: true,           // Open browser automatically
    strictPort: true,     // Don't try other ports if 5174 is busy
    cors: true,           // Enable CORS
    hmr: {
      overlay: true       // Show error overlays
    }
  },
  preview: {
    port: 5174,           // Also for preview mode
    host: true
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  }
})