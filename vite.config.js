import { defineConfig } from 'vite'
import { releases } from './src/releases.js'
import { releaseInfo } from './src/updates.js'
import { translationPlugin } from './translation/plugin.js'

// Keep the pixel painters cacheable separately from the simulation and UI.
// Static imports keep every resolution available even when offline.
export default defineConfig({
  plugins: [translationPlugin(), {
    name: 'alone-version',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify(releaseInfo(releases)),
      })
    },
  }],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'art-details': [
            './src/art/detail.js',
            './src/art/bedDetail.js',
            './src/art/chartroom.js',
            './src/art/catPaths.js',
            './src/art/hearth.js',
            './src/art/lanternKeeper.js',
            './src/art/leisure.js',
            './src/art/panorama.js',
            './src/art/roomArt.js',
            './src/art/snowfall.js',
            './src/art/studyKeeper.js',
            './src/art/studyLight.js',
            './src/art/bedroomKeeper.js',
            './src/art/study4.js',
          ],
        },
      },
    },
  },
})
