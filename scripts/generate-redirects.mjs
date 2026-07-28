import { writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import siteIndex from '../web/src/content/site-index.json' with { type: 'json' }

const __dirname = dirname(fileURLToPath(import.meta.url))
const webDir = resolve(__dirname, '../web')

const redirects = []

// WordPress contact page
redirects.push({ from: '/contacte-amb-nosaltres', to: '/contacte' })
redirects.push({ from: '/contacte-amb-nosaltres/', to: '/contacte' })

// Category → section
for (const section of siteIndex.sections) {
  redirects.push({ from: `/category/${section.slug}`, to: `/seccions/${section.slug}` })
  redirects.push({ from: `/category/${section.slug}/`, to: `/seccions/${section.slug}` })
}

// Author pages
for (const author of siteIndex.authors ?? []) {
  if (author.slug === 'rafecadmin') continue
  redirects.push({ from: `/author/${author.slug}`, to: `/autors/${author.slug}` })
  redirects.push({ from: `/author/${author.slug}/`, to: `/autors/${author.slug}` })
}

// Article URLs (WP: /slug/author/)
for (const article of siteIndex.articles) {
  const authorSlug = article.authorSlug ?? article.author?.slug
  if (authorSlug) {
    redirects.push({ from: `/${article.slug}/${authorSlug}`, to: `/articles/${article.slug}` })
    redirects.push({ from: `/${article.slug}/${authorSlug}/`, to: `/articles/${article.slug}` })
  }
  redirects.push({ from: `/${article.slug}`, to: `/articles/${article.slug}` })
  redirects.push({ from: `/${article.slug}/`, to: `/articles/${article.slug}` })
}

// Netlify _redirects
const netlify = redirects.map((r) => `${r.from} ${r.to} 301`).join('\n') + '\n'
writeFileSync(resolve(webDir, 'public/_redirects'), netlify, 'utf8')

// Vercel vercel.json
const vercel = {
  redirects: redirects.map((r) => ({
    source: r.from,
    destination: r.to,
    permanent: true,
  })),
}
writeFileSync(resolve(webDir, 'vercel.json'), JSON.stringify(vercel, null, 2), 'utf8')

console.log(`redirects → ${redirects.length} rules`)
