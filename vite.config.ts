import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // Prepare optional formatters before the first request to avoid cache reloads.
    include: [
      'prettier/standalone',
      'prettier/plugins/html',
      'prettier/plugins/postcss',
      'prettier/plugins/babel',
      'prettier/plugins/estree',
    ],
  },
  // Using '/' for custom domain (prashanthgowda.com)
  base: '/',
})
