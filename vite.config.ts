import { copyFileSync, mkdirSync, readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function publicAssetBase(): Plugin {
  let base = '/'
  let sourceDir = ''
  // Vite handles HTML and CSS URLs. TS/JSON data also contains public asset URL strings.
  const assetUrl = /(['"`\s])\/(brand|capabilities|contact|fonts|hero|lanyard|media|more-works|practice|project-details)\//g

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
  plugins: [
    publicAssetBase(),
    react(),
    {
      name: 'pages-direct-links',
      apply: 'build',
      closeBundle() {
        const registered = readFileSync('src/data/project-details/routes.ts', 'utf8')
        const set = registered.split('new Set([')[1]?.split('])')[0] ?? ''
        const slugs = [...set.matchAll(/'([a-z0-9-]+)'/g)].map(match => match[1])
        if (!slugs.includes('alibaba-giftbox')) throw new Error('Missing giftbox route')
        const legacy = JSON.parse(readFileSync('src/data/projects.json', 'utf8'))
        const other = Array.isArray(legacy) ? legacy.map(entry => entry.slug).filter(slug => /^[a-z0-9-]+$/.test(slug)) : []
        const routes = new Set(['portfolio', 'work', 'contact', 'about', ...[...slugs, ...other].map(slug => 'work/' + slug)])
        for (const route of routes) {
          mkdirSync('dist/' + route, { recursive: true })
          copyFileSync('dist/index.html', 'dist/' + route + '/index.html')
        }
        copyFileSync('dist/index.html', 'dist/404.html')
      },
    },
  ],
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
