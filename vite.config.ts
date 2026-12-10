import { defineConfig } from 'vite'
import preact from '@preact/preset-vite'

export default defineConfig({
  plugins: [preact()],
  build: { outDir: 'dist', target: 'es2019', cssCodeSplit: false },
  server: { proxy: { '/api': 'http://localhost:3000', '/packs': 'http://localhost:3000' } },
})
