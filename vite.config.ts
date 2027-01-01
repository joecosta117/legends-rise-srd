import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import { searchIndex } from './scripts/search/plugin'

// https://vite.dev/config/
export default defineConfig({
  build: {
    // Keep shared game symbols cacheable and out of unrelated route chunks.
    assetsInlineLimit: (path) => path.endsWith('.png') ? false : undefined,
  },
  plugins: [react(), searchIndex()],
  server: {
    proxy: {
      '/api': 'http://localhost:8787',
    },
  },
})
