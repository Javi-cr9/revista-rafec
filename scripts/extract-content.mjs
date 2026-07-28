/**
 * Extrae todo el contenido público de revistarafec.com vía REST API de WordPress.
 * Uso: node scripts/extract-content.mjs
 */
import { writeFile, mkdir } from 'node:fs/promises'
import { join, basename } from 'node:path'
import { createWriteStream } from 'node:fs'
import { pipeline } from 'node:stream/promises'

const BASE = 'https://revistarafec.com/wp-json/wp/v2'
const OUT = join(import.meta.dirname, '..', 'web', 'src', 'content')
const ASSETS = join(import.meta.dirname, '..', 'web', 'public', 'assets')

/** @type {Map<string, string>} */
const mediaCache = new Map()

async function fetchJson(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`)
  return res.json()
}

async function fetchAll(endpoint, params = {}) {
  const items = []
  let page = 1
  while (true) {
    const qs = new URLSearchParams({ ...params, per_page: '100', page: String(page) })
    const url = `${BASE}/${endpoint}?${qs}&_embed`
    const batch = await fetchJson(url)
    if (!Array.isArray(batch) || batch.length === 0) break
    items.push(...batch)
    if (batch.length < 100) break
    page++
  }
  return items
}

function stripHtml(html) {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function decodeEntities(text) {
  return text
    .replace(/&#8217;/g, "'")
    .replace(/&#8216;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&hellip;/g, '…')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
}

function normalizeUrl(url) {
  if (!url) return url
  return url.replace(/^http:\/\//i, 'https://')
}

async function downloadFile(url, destPath) {
  const normalized = normalizeUrl(url)
  const res = await fetch(normalized)
  if (!res.ok) throw new Error(`Download failed: ${normalized}`)
  await pipeline(res.body, createWriteStream(destPath))
  return destPath
}

async function downloadMedia(url, subdir = 'images') {
  if (!url) return null
  const normalized = normalizeUrl(url)
  if (mediaCache.has(normalized)) return mediaCache.get(normalized)

  const filename = basename(new URL(normalized).pathname)
  const dir = join(ASSETS, subdir)
  await mkdir(dir, { recursive: true })
  const dest = join(dir, filename)
  const localPath = `/assets/${subdir}/${filename}`

  try {
    await downloadFile(normalized, dest)
    mediaCache.set(normalized, localPath)
    return localPath
  } catch (e) {
    console.warn(`  ⚠ No se pudo descargar: ${normalized}`, e.message)
    mediaCache.set(normalized, normalized)
    return normalized
  }
}

/** Descarga imágenes embebidas en HTML y reescribe URLs a rutas locales */
async function processHtmlImages(html, subdir = 'images') {
  if (!html) return html
  let result = html
  const urls = new Set()

  for (const match of html.matchAll(/(?:src|href)="(https?:\/\/revistarafec\.com\/wp-content\/uploads\/[^"?]+)/gi)) {
    urls.add(normalizeUrl(match[1]))
  }
  for (const match of html.matchAll(/(?:src|href)="(\/wp-content\/uploads\/[^"?]+)/gi)) {
    urls.add(`https://revistarafec.com${match[1]}`)
  }

  for (const url of urls) {
    const local = await downloadMedia(url, subdir)
    if (local && local.startsWith('/assets/')) {
      const escaped = url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      result = result.replace(new RegExp(escaped, 'gi'), local)
      result = result.replace(
        new RegExp(escaped.replace('https://', 'http://'), 'gi'),
        local,
      )
    }
  }

  return result
}

function parseEditorialCommittee(html) {
  const members = []
  const cardRegex =
    /rafec-team-card[\s\S]*?<img[^>]+src="([^"]+)"[\s\S]*?<h4[^>]*>([^<]+)<\/h4>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/gi
  let match
  while ((match = cardRegex.exec(html)) !== null) {
    members.push({
      name: decodeEntities(match[2].trim()),
      bio: decodeEntities(stripHtml(match[3])),
      photo: match[1],
    })
  }
  return members
}

function extractSocialLinks(html) {
  const instagram = html.match(/href="(https:\/\/instagram\.com\/[^"]+)"/)?.[1] ?? null
  const x = html.match(/href="(https:\/\/x\.com\/[^"]+)"/)?.[1] ?? null
  const harvardStyle =
    html.match(/href="(https:\/\/biblioteca\.uoc\.edu[^"]+)"/)?.[1] ?? null
  return { instagram, x, harvardStyle }
}

function getUserAvatar(user) {
  return (
    user.simple_local_avatar?.full ??
    user.simple_local_avatar?.['192'] ??
    user.avatar_urls?.['96'] ??
    null
  )
}

async function main() {
  console.log('📥 Extrayendo contenido de revistarafec.com...\n')

  await mkdir(OUT, { recursive: true })
  await mkdir(ASSETS, { recursive: true })

  const [posts, pages, categories, tags, users] = await Promise.all([
    fetchAll('posts'),
    fetchAll('pages'),
    fetchAll('categories'),
    fetchAll('tags'),
    fetchAll('users'),
  ])

  console.log(`  Posts: ${posts.length}`)
  console.log(`  Pages: ${pages.length}`)
  console.log(`  Categories: ${categories.length}`)
  console.log(`  Tags: ${tags.length}`)
  console.log(`  Users: ${users.length}`)

  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c]))
  const tagMap = Object.fromEntries(tags.map((t) => [t.id, t]))
  const userMap = Object.fromEntries(users.map((u) => [u.slug, u]))

  // Descargar avatares de autores
  const authors = []
  for (const user of users) {
    if (user.slug === 'rafecadmin') continue
    const avatarUrl = getUserAvatar(user)
    let avatar = null
    if (avatarUrl) {
      avatar = await downloadMedia(avatarUrl, 'avatars')
    }
    authors.push({
      id: user.id,
      name: user.name,
      slug: user.slug,
      description: decodeEntities(stripHtml(user.description ?? '')),
      avatar,
      link: user.link,
    })
    console.log(`  ✓ Autor: ${user.name}`)
  }

  const articles = []
  for (const post of posts) {
    const featured = post._embedded?.['wp:featuredmedia']?.[0]
    const embeddedAuthor = post._embedded?.author?.[0]
    const authorSlug = post.link.split('/').filter(Boolean).pop()
    const wpUser = userMap[authorSlug]

    let coverImage = null
    if (featured?.source_url) {
      coverImage = await downloadMedia(featured.source_url, 'covers')
    }

    const authorName = wpUser?.name ?? embeddedAuthor?.name ?? authorSlug
    const authorDescription = wpUser
      ? decodeEntities(stripHtml(wpUser.description ?? ''))
      : decodeEntities(stripHtml(embeddedAuthor?.description ?? ''))

    let authorAvatar = null
    const avatarUrl = wpUser ? getUserAvatar(wpUser) : embeddedAuthor?.avatar_urls?.['96']
    if (avatarUrl) {
      authorAvatar = await downloadMedia(avatarUrl, 'avatars')
    }

    const rawContent = post.content.rendered
    const content = await processHtmlImages(rawContent, 'images')

    articles.push({
      id: post.id,
      slug: post.slug,
      authorSlug,
      title: decodeEntities(post.title.rendered),
      excerpt: decodeEntities(stripHtml(post.excerpt.rendered)),
      content,
      date: post.date,
      modified: post.modified,
      coverImage,
      author: {
        id: wpUser?.id ?? embeddedAuthor?.id,
        name: authorName,
        slug: authorSlug,
        description: authorDescription,
        avatar: authorAvatar,
      },
      categories: post.categories.map((id) => ({
        id,
        name: categoryMap[id]?.name,
        slug: categoryMap[id]?.slug,
      })),
      tags: post.tags.map((id) => ({
        id,
        name: tagMap[id]?.name,
        slug: tagMap[id]?.slug,
      })),
      link: post.link,
    })
    console.log(`  ✓ ${post.title.rendered.slice(0, 60)}...`)
  }

  const usefulPages = pages.filter((p) => p.slug !== 'sample-page')
  const staticPages = []
  let editorialCommittee = []
  let socialLinks = { instagram: null, x: null, harvardStyle: null }

  for (const page of usefulPages) {
    let content = await processHtmlImages(page.content.rendered, 'images')

    if (page.slug === 'sobre-el-projecte') {
      const parsed = parseEditorialCommittee(page.content.rendered)
      editorialCommittee = []
      for (const member of parsed) {
        const photo = await downloadMedia(member.photo, 'editorial')
        editorialCommittee.push({ ...member, photo })
      }
      console.log(`  ✓ Comitè editorial: ${editorialCommittee.length} membres`)
    }

    if (page.slug === 'contacte-amb-nosaltres') {
      socialLinks = extractSocialLinks(page.content.rendered)
      console.log('  ✓ Enllaços socials extrets')
    }

    staticPages.push({
      id: page.id,
      slug: page.slug,
      title: decodeEntities(page.title.rendered || page.slug),
      content,
      excerpt: decodeEntities(stripHtml(page.excerpt.rendered)),
      link: page.link,
    })
    console.log(`  ✓ Pàgina: ${page.slug}`)
  }

  // PDF del número 1
  const pdfUrl = 'https://revistarafec.com/wp-content/uploads/2026/05/RAFEC-n.1.pdf'
  await mkdir(join(ASSETS, 'pdfs'), { recursive: true })
  try {
    await downloadFile(pdfUrl, join(ASSETS, 'pdfs', 'RAFEC-n.1.pdf'))
    console.log('  ✓ PDF RAFEC-n.1.pdf')
  } catch (e) {
    console.warn('  ⚠ PDF no descargado:', e.message)
  }

  const logoUrls = [
    'https://revistarafec.com/wp-content/uploads/2025/12/WhatsApp-Image-2025-12-16-at-09.31.36.jpeg',
    'https://revistarafec.com/wp-content/uploads/2025/12/Diseno-sin-titulo-2-edited-1.png',
  ]
  for (const url of logoUrls) {
    await downloadMedia(url, 'brand')
  }
  console.log('  ✓ Logos de marca')

  const sections = categories
    .filter((c) => c.slug !== 'uncategorized')
    .map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      count: c.count,
      link: c.link,
    }))

  const tagList = tags.map((t) => ({ id: t.id, name: t.name, slug: t.slug }))

  // Números de revista: artículos por tag + PDF
  const issues = tagList
    .filter((t) => t.slug.startsWith('numero-'))
    .map((tag) => ({
      ...tag,
      pdfUrl: tag.slug === 'numero-01' ? '/assets/pdfs/RAFEC-n.1.pdf' : null,
      articleSlugs: articles
        .filter((a) => a.tags.some((t) => t.slug === tag.slug))
        .map((a) => a.slug),
    }))

  // Artículos sin tag de número pero publicados (p. ex. laltra-cara) → Número 1
  const untagged = articles.filter(
    (a) => !a.tags.some((t) => t.slug.startsWith('numero-')),
  )
  const issue01 = issues.find((i) => i.slug === 'numero-01')
  if (issue01) {
    for (const a of untagged) {
      if (!issue01.articleSlugs.includes(a.slug)) {
        issue01.articleSlugs.push(a.slug)
      }
    }
  }

  const output = {
    extractedAt: new Date().toISOString(),
    site: {
      name: 'Ràfec',
      tagline: "Revista d'història social i cultural dels Països Catalans.",
      email: 'revista.rafec@gmail.com',
      pdfUrl: '/assets/pdfs/RAFEC-n.1.pdf',
      logoWordmark: '/assets/brand/rafec-logo.png',
      logoIcon: '/assets/brand/rafec-icon.png',
      social: socialLinks,
    },
    articles,
    pages: staticPages,
    authors,
    editorialCommittee,
    sections,
    tags: tagList,
    issues,
  }

  await writeFile(join(OUT, 'site-data.json'), JSON.stringify(output, null, 2), 'utf-8')
  console.log(`\n✅ Guardado en web/src/content/site-data.json`)
  console.log(
    `   ${articles.length} artículos, ${staticPages.length} páginas, ${authors.length} autores`,
  )

  const { execSync } = await import('node:child_process')
  execSync('node scripts/split-content.mjs', {
    cwd: join(import.meta.dirname, '..'),
    stdio: 'inherit',
  })
}

main().catch((err) => {
  console.error('❌ Error:', err)
  process.exit(1)
})
