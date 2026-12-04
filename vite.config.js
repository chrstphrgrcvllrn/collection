import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves this site from /collection/
  base: '/collection/',
  plugins: [react()],
})
