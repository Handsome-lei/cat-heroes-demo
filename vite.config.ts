import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths keep the static build portable across hosts/subpaths.
  base: './',
  plugins: [react()],
})
