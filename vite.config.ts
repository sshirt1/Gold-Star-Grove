import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' lets the built site work from any folder (e.g. GitHub Pages /Gold-Star-Grove/)
export default defineConfig({
  base: './',
  plugins: [react()],
})
