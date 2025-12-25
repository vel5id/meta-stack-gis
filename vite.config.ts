import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/meta-stack-gis/',  // GitHub Pages repository name
  build: {
    outDir: 'dist',
    sourcemap: false
  }
})

