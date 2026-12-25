import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { FlexStaticDetail } from './src/components/project-detail/FlexStaticDetail'
import { flexEarlyCover, flexCompactCoverMedia, flexMobileCoverMedia } from './src/components/project-detail/FlexCoverPicture'
import { HomeHeroFrame } from './src/components/HomeHeroFrame'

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

/** Preserve the exact hashed JS/CSS dependency tree of the currently deployed page.
 * This keeps stale HTML working while CDNs and open tabs switch to this build.
 */
function keepPreviousPagesAssets(): Plugin {
  let output = ''
  let base = ''
  const origin = 'https://zhangkaiyue512-cmyk.github.io'
  const pattern = /(?:\.\/|assets\/|["'\x60])([A-Za-z0-9][A-Za-z0-9_-]*-[A-Za-z0-9_-]{6,}\.(?:js|css))(?=["'\x60?#]|$)/g
  function names(source: string) {
    return [...source.matchAll(pattern)].map(match => match[1])
  }
  async function get(url: string) {
    for (let count = 0; count < 3; count++) {
      try {
        const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(18000) })
        if (response.ok) return response
        throw new Error(`${response.status} for ${url}`)
      } catch (error) {
        if (count === 2) throw error
      }
    }
    throw new Error('Previous release asset unavailable')
  }
  return {
    name: 'keep-previous-pages-assets',
    apply: 'build',
    configResolved(config) {
      output = resolve(config.root, config.build.outDir)
      base = config.base
    },
    async closeBundle() {
      if (base !== '/ZKY-design-website/' || (process.env.GITHUB_ACTIONS !== 'true' && process.env.VERIFY_PAGES_RETENTION !== '1')) return
      const assetBase = origin + base + 'assets/'
      const html = await (await get(origin + base + '?preserve_previous=' + Date.now())).text()
      const entries = names(html)
      if (!entries.some(name => name.startsWith('index-') && name.endsWith('.js'))) throw new Error('Previous release entry script not found')
      // Keep one extra release during rapid hotfixes so a tab that survived the
      // last deployment is not stranded by the next deployment.
      const historyFile = 'pages-previous-entries.txt'
      const historyResponse = await fetch(origin + base + historyFile + '?check=' + Date.now(), {
        redirect: 'error', signal: AbortSignal.timeout(18000),
      })
      if (!historyResponse.ok && historyResponse.status !== 404) throw new Error('Previous Pages release history unavailable')
      const previousEntries = historyResponse.ok
        ? (await historyResponse.text()).trim().split(/\s+/).filter(name => /^[A-Za-z0-9][A-Za-z0-9_-]*-[A-Za-z0-9_-]{6,}\.(?:js|css)$/.test(name)).slice(0, 12)
        : ['index-BwqCBPIO.js', 'index-DqZbaJiL.css']
      const pending = new Set([...entries, ...previousEntries])
      const seen = new Set<string>()
      const dir = resolve(output, 'assets')
      mkdirSync(dir, { recursive: true })
      let copied = 0
      while (pending.size) {
        const batch = Array.from(pending).filter(name => !seen.has(name))
        pending.clear()
        if (seen.size + batch.length > 100) throw new Error('Previous release asset traversal exceeded its limit')
        batch.forEach(name => seen.add(name))
        await Promise.all(batch.map(async name => {
          const destination = resolve(dir, name)
          let source: string
          if (existsSync(destination)) {
            source = readFileSync(destination, 'utf8')
          } else {
            const response = await get(assetBase + name)
            const mime = response.headers.get('content-type') || ''
            const expected = name.endsWith('.css') ? /text\/css/i : /javascript/i
            if (!expected.test(mime)) throw new Error(`Unexpected response for preserved asset: ${name}`)
            const bytes = Buffer.from(await response.arrayBuffer())
            writeFileSync(destination, bytes)
            copied++
            source = bytes.toString('utf8')
          }
          names(source).filter(child => !seen.has(child)).forEach(child => pending.add(child))
        }))
      }
      // One-time compatibility for the exact older HTML observed cached on iPad.
      // Its larger project payload is fetched only when opened, through the current entry.
      const newHtml = readFileSync(resolve(output, 'index.html'), 'utf8')
      for (const [oldName, extension] of [['index-Bj_B7Euo.js', '.js'], ['index-ClcNgYul.css', '.css']] as const) {
        const fresh = names(newHtml).find(name => name.startsWith('index-') && name.endsWith(extension))
        if (!fresh) throw new Error('New entry for old iPad cache could not be located')
        const oldPath = resolve(dir, oldName)
        if (!existsSync(oldPath)) {
          // Preserve a single module identity; a byte-for-byte JS copy would mount React twice.
          if (extension === '.js') writeFileSync(oldPath, `import './${fresh}'\n`)
          else copyFileSync(resolve(dir, fresh), oldPath)
        }
      }
      writeFileSync(resolve(output, historyFile), [...new Set(entries)].slice(0, 12).join('\n') + '\n')
      console.log(`Preserved ${copied} previous Pages assets (${seen.size} verified)`)
    },
  }
}

let outputDir = ''
let sourceRoot = ''
let pagesBase = '/'
export default defineConfig({
  plugins: [
    publicAssetBase(),
    keepPreviousPagesAssets(),
    react(),
    {
      name: 'pages-direct-links',
      configResolved(config) { sourceRoot = config.root; outputDir = resolve(config.root, config.build.outDir); pagesBase = config.base },
      apply: 'build',
      closeBundle() {
        const registered = readFileSync(resolve(sourceRoot,'src/data/project-details/routes.ts'), 'utf8')
        const set = registered.split('new Set([')[1]?.split('])')[0] ?? ''
        const slugs = [...set.matchAll(/'([a-z0-9-]+)'/g)].map(match => match[1])
        if (!slugs.includes('alibaba-giftbox')) throw new Error('Missing giftbox route')
        const legacy = JSON.parse(readFileSync(resolve(sourceRoot,'src/data/projects.json'), 'utf8'))
        const other = Array.isArray(legacy) ? legacy.map(entry => entry.slug).filter(slug => /^[a-z0-9-]+$/.test(slug)) : []
        const routes = new Set(['portfolio', 'work', 'contact', 'about', ...[...slugs, ...other].map(slug => 'work/' + slug)])
        const siteShell = readFileSync(outputDir + '/index.html', 'utf8')
        // Direct detail/list requests share the app shell, not the homepage image.
        const innerShell = siteShell.replace(/<link\b[^>]*\bdata-site-home-portrait\b[^>]*>/, '')
        if (innerShell === siteShell) throw new Error('Expected the homepage portrait preload')
        const empty = '<div id="root"></div>'
        const flexRoute = 'work/flexgalaxy-ai'
        for (const route of routes) {
          mkdirSync(outputDir + '/' + route, { recursive: true })
          if (route !== flexRoute) {
            writeFileSync(outputDir + '/' + route + '/index.html', innerShell)
            continue
          }
          const flexPaint = renderToStaticMarkup(
            createElement('main', { id: 'content', tabIndex: -1 }, createElement(FlexStaticDetail, { base: pagesBase })))
            // Picture selection owns the wide variant; do not also fetch compact there.
            .replace(/<link\b[^>]*\brel="preload"[^>]*>/g, '')
          const covers = flexEarlyCover(pagesBase)
          const coverPreload = [[covers.mobile, flexMobileCoverMedia], [covers.compact, flexCompactCoverMedia]]
            .map(([href, media]) => '<link rel="preload" as="image" type="image/webp" href="' +
              href + '" media="' + media + '" fetchpriority="high">').join('')
          // Let the app entry start alongside the first-pass image instead of after it.
          const flexShell = innerShell.replace(/(<script type="module"[^>]*><\/script>)/, '$1' + coverPreload)
            .replace(empty, '<div id="root">' + flexPaint + '</div>')
          writeFileSync(outputDir + '/' + route + '/index.html', flexShell)
        }
        writeFileSync(outputDir + '/404.html', innerShell)
        if (!siteShell.includes(empty)) throw new Error('Expected an empty homepage root')
        const firstPaint = renderToStaticMarkup(createElement('main', { id: 'content', tabIndex: -1 },
          createElement(HomeHeroFrame, { staticPreview: true })), { identifierPrefix: 'home-first-paint-' })
          // The document already preloads the chosen portrait; don't let the
          // server renderer add a second set of image preloads to the shell.
          .replace(/<link\b[^>]*\brel="preload"[^>]*>/g, '')
          .replace(/(^|[\s"'=])\/hero\//g, (_, prefix) => prefix + pagesBase + 'hero/')
        writeFileSync(outputDir + '/index.html', siteShell.replace(empty, '<div id="root">' + firstPaint + '</div>'))
      },
    },
  ],
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  build: {
    // On Safari without modulepreload, Vite's fetch polyfill can download the
    // lazy module separately from the real import. Use native preload hints;
    // Vite still loads dependent CSS and reports a failed import for recovery.
    modulePreload: { polyfill: false },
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

