import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  // Для публикации на GitHub Pages (project page /bioverce) передайте GITHUB_BASE=1
  base: process.env.GITHUB_BASE === '1' ? '/bioverce/' : '/',
  plugins: [react(), {
    name: 'offline-lab-manifest',
    generateBundle(_, bundle) {
      this.emitFile({ type: 'asset', fileName: 'offline.json',
        source: JSON.stringify(Object.keys(bundle).filter(file => /\.(js|css)$/.test(file))) })
    },
  }],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1500,
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
  },
})
