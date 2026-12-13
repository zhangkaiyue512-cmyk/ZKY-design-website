import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function publicAssetBase(): Plugin {
  let base = '/'
  let sourceDir = ''
  // Vite handles HTML and CSS URLs. TS/JSON data also contains public asset URL strings.
  const assetUrl = /(['"`])\/(brand|capabilities|contact|fonts|hero|lanyard|media|more-works|practice|project-details)\//g

  return {
    name: 'public-asset-base',
    apply: 'build',
    enforce: 'pre',
    configResolved(config) {
      base = config.base
      sourceDir = `${config.root}/src/`
    },
    transform(code, id) {
      if (base === '/' || !id.startsWith(sourceDir) || !/\.(tsx?|json)$/.test(id)) return
      const rewritten = code.replace(assetUrl, (_, quote, directory) => `${quote}${base}${directory}/`)
      if (rewritten !== code) return { code: rewritten, map: null }
    },
  }
}

export default defineConfig({
  plugins: [publicAssetBase(), react()],
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  build: {
    chunkSizeWarningLimit: 2500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/@dimforge/rapier3d-compat/')) return 'rapier'
        },
      },
    },
  },
})
