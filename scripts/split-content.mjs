/**
 * Genera un índex lleuger (sense HTML) per reduir el bundle inicial.
 * S'executa automàticament després de extract-content.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const contentDir = join(import.meta.dirname, '..', 'web', 'src', 'content')
const dataPath = join(contentDir, 'site-data.json')

const raw = JSON.parse(await readFile(dataPath, 'utf-8'))

const index = {
  extractedAt: raw.extractedAt,
  site: raw.site,
  sections: raw.sections,
  tags: raw.tags,
  issues: raw.issues ?? [],
  authors: raw.authors ?? [],
  editorialCommittee: raw.editorialCommittee ?? [],
  pages: (raw.pages ?? []).map(({ content: _c, ...meta }) => meta),
  articles: raw.articles.map(({ content: _c, ...meta }) => meta),
}

await writeFile(join(contentDir, 'site-index.json'), JSON.stringify(index, null, 2), 'utf-8')

await mkdir(join(contentDir, 'articles'), { recursive: true })
for (const article of raw.articles) {
  await writeFile(
    join(contentDir, 'articles', `${article.slug}.json`),
    JSON.stringify({ content: article.content }),
    'utf-8',
  )
}

await mkdir(join(contentDir, 'pages'), { recursive: true })
for (const page of raw.pages ?? []) {
  if (page.slug === 'home') continue
  await writeFile(
    join(contentDir, 'pages', `${page.slug}.json`),
    JSON.stringify({ content: page.content }),
    'utf-8',
  )
}

console.log(
  `✅ Índex, ${raw.articles.length} articles, ${(raw.pages ?? []).length} pàgines separades`,
)
