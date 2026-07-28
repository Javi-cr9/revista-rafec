/** Extract paragraph texts from article HTML for translation workflow */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const articlesDir = join(__dirname, '..', 'web', 'src', 'content', 'articles')
const outDir = join(__dirname, 'i18n-segments')

const slug = process.argv[2]
if (!slug) {
  console.error('Usage: node extract-segments.mjs <slug>')
  process.exit(1)
}

const raw = JSON.parse(await readFile(join(articlesDir, `${slug}.json`), 'utf-8'))
const html = raw.content

const re = /(<(?:p|h[1-6]|li|td|th|figcaption|blockquote)[^>]*>)([\s\S]*?)(<\/(?:p|h[1-6]|li|td|th|figcaption|blockquote)>)/gi
const segments = []
let m
let i = 0
while ((m = re.exec(html)) !== null) {
  segments.push({
    id: i++,
    open: m[1],
    inner: m[2],
    close: m[3],
  })
}

await mkdir(outDir, { recursive: true })
await writeFile(join(outDir, `${slug}.json`), JSON.stringify({ slug, html, segments }, null, 2), 'utf-8')
console.log(`Extracted ${segments.length} segments from ${slug}`)
