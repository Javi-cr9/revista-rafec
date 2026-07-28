/**
 * Tradueix articles HTML del català a es/en/de preservant tags i classes.
 * Usa l'API no oficial de Google Translate.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const articlesDir = join(root, 'web', 'src', 'content', 'articles')
const outBase = join(root, 'web', 'src', 'content', 'i18n')

const SLUGS = [
  'la-tensio-migratoria-explica-la-societat-catalana',
  'dones-bandolers-i-societat-presencia-femenina-en-el-context-del-bandolerisme-catala-xvi-xvii',
  'la-pobresa-i-lassistencia-als-pobres-a-la-catalunya-baixmedieval-una-mirada-rural',
  'el-cinema-com-a-eina-de-reproduccio-de-les-relacions-de-poder',
  'noves-formes-desclavituds-modernes-neocolonialisme-extractivisme-i-austeritat',
  'laltra-cara-del-feixisme-italia-el-colonialisme-africa',
  'sota-vigilancia-vida-quotidiana-experiencies-concentracionaries-i-resistencia-a-les-new-village-de-malaisia-1948-1955',
  'la-concepcio-de-la-pobresa-al-segle-xvi-sacralitzacio-dessacralitzacio-i-assistencia',
  'entrevista-a-marcus-rediker-el-sentit-de-la-historia-des-de-baix',
]

const LOCALES = [
  { code: 'es', tl: 'es' },
  { code: 'en', tl: 'en' },
  { code: 'de', tl: 'de' },
]

const cache = new Map()
const CHUNK_MAX = 4500
const CONCURRENCY = 4

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

function chunkText(text) {
  if (text.length <= CHUNK_MAX) return [text]
  const chunks = []
  let rest = text
  while (rest.length > CHUNK_MAX) {
    let cut = rest.lastIndexOf('. ', CHUNK_MAX)
    if (cut < CHUNK_MAX / 2) cut = rest.lastIndexOf(' ', CHUNK_MAX)
    if (cut < CHUNK_MAX / 2) cut = CHUNK_MAX
    chunks.push(rest.slice(0, cut + 1).trim())
    rest = rest.slice(cut + 1).trim()
  }
  if (rest) chunks.push(rest)
  return chunks
}

async function fetchTranslation(chunk, tl) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=ca&tl=${tl}&dt=t&q=${encodeURIComponent(chunk)}`
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      const translated = data[0]?.map((x) => x[0]).join('') ?? chunk
      if (translated && translated !== chunk) return translated
      if (attempt < 4) await sleep(800 * (attempt + 1))
      else return translated || chunk
    } catch {
      await sleep(1000 * (attempt + 1))
    }
  }
  return chunk
}

async function translateText(text, tl) {
  const key = `${tl}::${text}`
  if (cache.has(key)) return cache.get(key)
  if (!text.trim() || /^[\d\s.,;:!?\-–—'"«»()[\]{}%$@#&*+=/\\|<>]+$/.test(text)) {
    cache.set(key, text)
    return text
  }

  const chunks = chunkText(text)
  const results = new Array(chunks.length)
  let next = 0

  async function worker() {
    while (next < chunks.length) {
      const i = next++
      results[i] = await fetchTranslation(chunks[i], tl)
      await sleep(200)
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, chunks.length) }, () => worker()))
  const result = results.join(' ')
  cache.set(key, result)
  return result
}

async function translateHtml(html, tl) {
  const parts = html.split(/(<[^>]+>)/g)
  const textIndices = []
  for (let i = 0; i < parts.length; i++) {
    if (!parts[i].startsWith('<') && parts[i].trim()) textIndices.push(i)
  }

  let cursor = 0
  async function translateWorker() {
    while (cursor < textIndices.length) {
      const idx = textIndices[cursor++]
      parts[idx] = await translateText(parts[idx], tl)
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, textIndices.length || 1) }, () => translateWorker()),
  )
  return parts.join('')
}

async function translateArticle(slug, html, locale) {
  const outDir = join(outBase, locale.code, 'articles')
  await mkdir(outDir, { recursive: true })
  console.log(`Translating ${slug} -> ${locale.code}...`)
  const translated = await translateHtml(html, locale.tl)
  await writeFile(join(outDir, `${slug}.json`), JSON.stringify({ content: translated }), 'utf-8')
  console.log(`  ✓ ${locale.code}/${slug}.json`)
}

async function main() {
  const onlySlug = process.argv[2]
  const onlyLocale = process.argv[3]
  const slugs = onlySlug ? [onlySlug] : SLUGS
  const locales = onlyLocale ? LOCALES.filter((l) => l.code === onlyLocale) : LOCALES

  for (const slug of slugs) {
    const raw = JSON.parse(await readFile(join(articlesDir, `${slug}.json`), 'utf-8'))
    await Promise.all(locales.map((locale) => translateArticle(slug, raw.content, locale)))
  }
  console.log('Done.')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
