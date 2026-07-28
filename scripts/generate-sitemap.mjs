import { writeFileSync, mkdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import siteIndex from '../web/src/content/site-index.json' with { type: 'json' }

const __dirname = dirname(fileURLToPath(import.meta.url))
const SITE_URL = 'https://revistarafec.com'
const outDir = resolve(__dirname, '../web/public')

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

const urls = [
  ...staticRoutes.map((path) => ({ loc: `${SITE_URL}${path}`, priority: path === '/' ? '1.0' : '0.8', changefreq: 'weekly' })),
  ...siteIndex.articles.map((a) => ({
    loc: `${SITE_URL}/articles/${a.slug}`,
    lastmod: (a.modified ?? a.date)?.slice(0, 10),
    priority: '0.9',
    changefreq: 'monthly',
  })),
  ...siteIndex.sections.map((s) => ({
    loc: `${SITE_URL}/seccions/${s.slug}`,
    priority: '0.7',
    changefreq: 'weekly',
  })),
  ...(siteIndex.authors ?? [])
    .filter((a) => a.slug !== 'rafecadmin')
    .map((a) => ({
      loc: `${SITE_URL}/autors/${a.slug}`,
      priority: '0.6',
      changefreq: 'monthly',
    })),
  ...(siteIndex.issues ?? []).map((i) => ({
    loc: `${SITE_URL}/numero/${i.slug}`,
    priority: '0.8',
    changefreq: 'monthly',
  })),
  {
    loc: `${SITE_URL}${siteIndex.site?.pdfUrl ?? '/assets/pdfs/RAFEC-n.1.pdf'}`,
    priority: '0.7',
    changefreq: 'yearly',
  },
]

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`

mkdirSync(outDir, { recursive: true })
writeFileSync(resolve(outDir, 'sitemap.xml'), xml, 'utf8')
console.log(`sitemap.xml → ${urls.length} URLs`)
