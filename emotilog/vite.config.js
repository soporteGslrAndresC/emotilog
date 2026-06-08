import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist'
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: [new URL('./vitest.setup.js', import.meta.url).pathname],
    exclude: [
      '**/node_modules/**',
      '**/e2e/**',
    ],
    coverage: {
      provider: 'v8',
    }
  }
})