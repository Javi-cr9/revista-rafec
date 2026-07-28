/** Bundles scripts/i18n-html/{locale}/{slug}.html -> web/src/content/i18n/{locale}/articles/{slug}.json */
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const srcBase = join(__dirname, 'i18n-html')
const outBase = join(__dirname, '..', 'web', 'src', 'content', 'i18n')

for (const locale of ['es', 'en', 'de']) {
  const localeDir = join(srcBase, locale)
  let files
  try {
    files = (await readdir(localeDir)).filter((f) => f.endsWith('.html'))
  } catch {
    continue
  }
  const outDir = join(outBase, locale, 'articles')
  await mkdir(outDir, { recursive: true })
  for (const file of files) {
    const slug = file.replace(/\.html$/, '')
    const html = await readFile(join(localeDir, file), 'utf-8')
    await writeFile(join(outDir, `${slug}.json`), JSON.stringify({ content: html }, null, 2), 'utf-8')
    console.log(`✓ ${locale}/${slug}.json`)
  }
}
console.log('Bundle complete.')
