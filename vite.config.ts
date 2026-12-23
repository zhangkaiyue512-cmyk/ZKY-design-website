import { copyFileSync, mkdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function publicAssetBase(): Plugin {
  let base = '/'
  let sourceDir = ''
  // Vite handles HTML and CSS URLs. TS/JSON data also contains public asset URL strings.
  const assetUrl = /(['"`\s(])\/(brand|capabilities|contact|fonts|images|hero|lanyard|media|more-works|practice|project-details)\//g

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

let outputDir = ''
let sourceRoot = ''
export default defineConfig({
  plugins: [
    publicAssetBase(),
    react(),
    {
      name: 'pages-direct-links',
      configResolved(config) { sourceRoot = config.root; outputDir = resolve(config.root, config.build.outDir) },
      apply: 'build',
      closeBundle() {
        const registered = readFileSync(resolve(sourceRoot,'src/data/project-details/routes.ts'), 'utf8')
        const set = registered.split('new Set([')[1]?.split('])')[0] ?? ''
        const slugs = [...set.matchAll(/'([a-z0-9-]+)'/g)].map(match => match[1])
        if (!slugs.includes('alibaba-giftbox')) throw new Error('Missing giftbox route')
        const legacy = JSON.parse(readFileSync(resolve(sourceRoot,'src/data/projects.json'), 'utf8'))
        const other = Array.isArray(legacy) ? legacy.map(entry => entry.slug).filter(slug => /^[a-z0-9-]+$/.test(slug)) : []
        const routes = new Set(['portfolio', 'work', 'contact', 'about', ...[...slugs, ...other].map(slug => 'work/' + slug)])
        for (const route of routes) {
          mkdirSync(outputDir + '/' + route, { recursive: true })
          copyFileSync(outputDir + '/index.html', outputDir + '/' + route + '/index.html')
        }
        copyFileSync(outputDir + '/index.html', outputDir + '/404.html')
      },
    },
  ],
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  build: {
    cssTarget: 'safari14',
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

