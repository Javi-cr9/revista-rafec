/**
 * Fast HTML article translation ca -> es/en/de via Google Translate (fetch).
 * Preserves HTML tags; translates text nodes inside block elements.
 */
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const articlesDir = join(root, 'web', 'src', 'content', 'articles')
const outBase = join(root, 'web', 'src', 'content', 'i18n')

const SLUGS = (await readdir(articlesDir))
  .filter((f) => f.endsWith('.json'))
  .map((f) => f.replace(/\.json$/, ''))

const LOCALES = [
  { code: 'es', tl: 'es' },
  { code: 'en', tl: 'en' },
  { code: 'de', tl: 'de' },
]

const cache = new Map()

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

async function googleTranslate(text, tl) {
  const trimmed = text.trim()
  if (!trimmed) return text
  const key = `${tl}::${trimmed}`
  if (cache.has(key)) return cache.get(key)

  const catalanHints =
    /[àèéíòóúüç]|(\b(el|la|els|les|dels|de|i|en|per|amb|com|aquest|aquesta|segons|també|però|mentre|quan|tot|més|molt|són|va|van|fou|serà|ha|han|és|està|estaven|així|això|aquell|aquella|entre|sobre|sota|després|abans|només|cal|article|segle|història|pobresa|pobres|introducció|conclusió|bibliografia|resum|paraules clau|immigració|bandoler|vida|forma|treball|ciutat|població|societat|catalana|català)\b)/i
  if (!catalanHints.test(trimmed) && trimmed.length > 50) {
    cache.set(key, text)
    return text
  }

  const chunks = []
  let rest = trimmed
  const MAX = 4500
  while (rest.length > MAX) {
    let cut = rest.lastIndexOf('. ', MAX)
    if (cut < MAX / 3) cut = rest.lastIndexOf(' ', MAX)
    if (cut < MAX / 3) cut = MAX
    chunks.push(rest.slice(0, cut + 1))
    rest = rest.slice(cut + 1)
  }
  if (rest) chunks.push(rest)

  const parts = []
  for (const chunk of chunks) {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=ca&tl=${tl}&dt=t&q=${encodeURIComponent(chunk)}`
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        const res = await fetch(url, {
          headers: { 'User-Agent': 'Mozilla/5.0' },
        })
        const data = await res.json()
        if (Array.isArray(data?.[0])) {
          parts.push(data[0].map((x) => x[0]).join(''))
          await sleep(100)
          break
        }
      } catch {
        await sleep(500)
      }
      if (attempt === 3) parts.push(chunk)
    }
  }
  const result = parts.join('')
  cache.set(key, result)
  return result
}

async function translateBlock(html, tl) {
  const parts = html.split(/(<[^>]+>)/g)
  const out = []
  for (const part of parts) {
    if (part.startsWith('<')) {
      out.push(part)
    } else if (part.trim()) {
      const leading = part.match(/^(\s*)/)[1]
      const trailing = part.match(/(\s*)$/)[1]
      out.push(leading + (await googleTranslate(part.trim(), tl)) + trailing)
    } else {
      out.push(part)
    }
  }
  return out.join('')
}

function splitBlocks(html) {
  const re =
    /(<(?:p|h[1-6]|li|td|th|figcaption|blockquote|strong)[^>]*>[\s\S]*?<\/(?:p|h[1-6]|li|td|th|figcaption|blockquote|strong)>)/gi
  const blocks = []
  let last = 0
  let m
  while ((m = re.exec(html)) !== null) {
    if (m.index > last) blocks.push({ type: 'raw', content: html.slice(last, m.index) })
    blocks.push({ type: 'block', content: m[1] })
    last = m.index + m[1].length
  }
  if (last < html.length) blocks.push({ type: 'raw', content: html.slice(last) })
  return blocks
}

async function translateHtml(html, tl) {
  const blocks = splitBlocks(html)
  const out = []
  for (const b of blocks) {
    if (b.type === 'raw') {
      out.push(b.content)
    } else {
      const tagMatch = b.content.match(/^<([a-z0-9]+)/i)
      if (tagMatch?.[1]?.toLowerCase() === 'strong' && b.content.length < 120) {
        const open = b.content.match(/^<[^>]+>/)[0]
        const close = b.content.match(/<\/[^>]+>$/)[0]
        const inner = b.content.slice(open.length, b.content.length - close.length)
        out.push(open + (await googleTranslate(inner, tl)) + close)
      } else {
        const openTag = b.content.match(/^<[^>]+>/)[0]
        const closeTag = b.content.match(/<\/[^>]+>$/)[0]
        const inner = b.content.slice(openTag.length, b.content.length - closeTag.length)
        out.push(openTag + (await translateBlock(inner, tl)) + closeTag)
      }
    }
  }
  return out.join('')
}

async function main() {
  const filterSlug = process.argv[2]
  const filterLocale = process.argv[3]
  const slugs = filterSlug ? SLUGS.filter((s) => s === filterSlug) : SLUGS
  const locales = filterLocale ? LOCALES.filter((l) => l.code === filterLocale) : LOCALES

  for (const slug of slugs) {
    const raw = JSON.parse(await readFile(join(articlesDir, `${slug}.json`), 'utf-8'))
    for (const { code, tl } of locales) {
      const outDir = join(outBase, code, 'articles')
      await mkdir(outDir, { recursive: true })
      console.log(`[${code}] ${slug}...`)
      const translated = await translateHtml(raw.content, tl)
      await writeFile(join(outDir, `${slug}.json`), JSON.stringify({ content: translated }, null, 2), 'utf-8')
      console.log(`  ✓ done`)
    }
  }
  console.log('All done.')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
