import { defineConfig } from 'vite'

// Keep the pixel painters cacheable separately from the simulation and UI.
// Static imports keep every resolution available even when offline.
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'art-details': [
            './src/art/detail.js',
            './src/art/bedDetail.js',
            './src/art/roomArt.js',
            './src/art/study4.js',
          ],
        },
      },
    },
  },
})
