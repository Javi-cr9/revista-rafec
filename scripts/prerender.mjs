/**
 * Post-build static prerender for SEO (meta tags + content for non-JS crawlers).
 * Requires: npm install puppeteer (devDependency in web/)
 */
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { resolve, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import siteIndex from '../web/src/content/site-index.json' with { type: 'json' }

const __dirname = dirname(fileURLToPath(import.meta.url))
const webDir = resolve(__dirname, '../web')
const distDir = resolve(webDir, 'dist')
const PORT = Number(process.env.PRERENDER_PORT) || 34567
const ORIGIN = `http://localhost:${PORT}`

const staticRoutes = [
  '/',
  '/articles',
  '/seccions',
  '/sobre-el-projecte',
  '/contacte',
  '/darrer-numero',
  '/autors',
  '/avis-legal',
  '/privacitat',
  '/galetes',
]

function getRoutes() {
  const dynamic = [
    ...siteIndex.articles.map((a) => `/articles/${a.slug}`),
    ...siteIndex.sections.map((s) => `/seccions/${s.slug}`),
    ...(siteIndex.authors ?? [])
      .filter((a) => a.slug !== 'rafecadmin')
      .map((a) => `/autors/${a.slug}`),
    ...(siteIndex.issues ?? []).map((i) => `/numero/${i.slug}`),
  ]
  return [...staticRoutes, ...dynamic]
}

function outPath(route) {
  if (route === '/') return join(distDir, 'index.html')
  return join(distDir, route.slice(1), 'index.html')
}

function waitForServer(ms = 30000) {
  return new Promise((resolvePromise, reject) => {
    const start = Date.now()
    const tick = async () => {
      try {
        const res = await fetch(`${ORIGIN}/`)
        if (res.ok) return resolvePromise()
      } catch {
        /* retry */
      }
      if (Date.now() - start > ms) return reject(new Error('Preview server timeout'))
      setTimeout(tick, 500)
    }
    tick()
  })
}

async function main() {
  if (!existsSync(distDir)) {
    console.warn('prerender: dist/ not found, skipping')
    return
  }

  let puppeteer
  try {
    const { createRequire } = await import('node:module')
    const require = createRequire(resolve(webDir, 'package.json'))
    puppeteer = require('puppeteer')
  } catch (err) {
    console.warn('prerender: puppeteer not available — run `npm i -D puppeteer` in web/', err?.message ?? '')
    return
  }

  const viteBin = resolve(webDir, 'node_modules/vite/bin/vite.js')
  const preview = spawn(process.execPath, [viteBin, 'preview', '--port', String(PORT), '--strictPort'], {
    cwd: webDir,
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  preview.stdout?.on('data', (d) => process.stdout.write(d))
  preview.stderr?.on('data', (d) => process.stderr.write(d))

  let previewExited = false
  preview.on('exit', () => {
    previewExited = true
  })

  try {
    await waitForServer()
    const routes = getRoutes()
    const browser = await puppeteer.launch({ headless: true })
    const page = await browser.newPage()

    for (const route of routes) {
      const url = `${ORIGIN}${route}`
      await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 })
      await page.waitForSelector('#root', { timeout: 10000 })
      // Allow react-helmet-async to flush head tags
      await page.evaluate(() => new Promise((r) => setTimeout(r, 300)))

      const html = await page.content()
      const target = outPath(route)
      mkdirSync(dirname(target), { recursive: true })
      writeFileSync(target, html, 'utf8')
      process.stdout.write(`  prerendered ${route}\n`)
    }

    await browser.close()
    console.log(`prerender → ${routes.length} pages`)
  } finally {
    if (!previewExited) preview.kill('SIGTERM')
  }
}

main().catch((err) => {
  console.error('prerender failed:', err.message)
  process.exit(1)
})
