import rawData from '@/content/site-index.json'
import type { Article, Author, EditorialMember, Issue, Section, SiteConfig } from '@/types'

export const siteData = rawData as Omit<typeof rawData, 'articles'> & {
  articles: Omit<Article, 'content'>[]
}

export const SITE: SiteConfig = siteData.site ?? {
  name: 'Ràfec',
  tagline: "Revista d'història social i cultural dels Països Catalans.",
  email: 'revista.rafec@gmail.com',
  pdfUrl: '/assets/pdfs/RAFEC-n.1.pdf',
  logoWordmark: '/assets/brand/rafec-logo.png',
  logoIcon: '/assets/brand/rafec-icon.png',
  social: { instagram: null, x: null, harvardStyle: null },
}

export const VISUALS = {
  hero: '/assets/visuals/hero-editorial.jpg',
  texture: '/assets/visuals/texture-archives.jpg',
  issueCover: '/assets/visuals/issue-cover-premium.jpg',
  about: '/assets/visuals/hero-about.jpg',
  contact: '/assets/visuals/hero-contact.jpg',
  sections: '/assets/visuals/hero-sections.jpg',
  authors: '/assets/visuals/hero-authors.jpg',
  issue: '/assets/visuals/hero-issue.jpg',
  legal: '/assets/visuals/hero-legal.jpg',
  sectionHeroes: {
    migracions: '/assets/visuals/hero-section-migracions.jpg',
    'historia-dones-dissidencies': '/assets/visuals/hero-section-historia-dones-dissidencies.jpg',
    'historia-cultural': '/assets/visuals/hero-section-historia-cultural.jpg',
    'periferies-imperialisme': '/assets/visuals/hero-section-periferies-imperialisme.jpg',
    'miscel-lania': '/assets/visuals/hero-section-miscel-lania.jpg',
    entrevistes: '/assets/visuals/hero-section-entrevistes.jpg',
    rebellies: '/assets/visuals/hero-section-rebellies.jpg',
    violencies: '/assets/visuals/hero-section-violencies.jpg',
    ressenyes: '/assets/visuals/hero-section-ressenyes.jpg',
  } as Record<string, string>,
} as const

export function getSectionHero(slug: string): string {
  return VISUALS.sectionHeroes[slug] ?? VISUALS.sections
}

export const SECTION_COLORS: Record<string, string> = {
  migracions: '#c0392b',
  'historia-dones-dissidencies': '#8e44ad',
  'historia-cultural': '#2e4057',
  'periferies-imperialisme': '#1a6b4a',
  'miscel-lania': '#b8860b',
  entrevistes: '#d35400',
  rebellies: '#922b21',
  violencies: '#566573',
  ressenyes: '#7f8c8d',
}

export const NAV_SECTIONS = [
  { slug: 'historia-cultural', label: 'Història cultural' },
  { slug: 'historia-dones-dissidencies', label: 'Història de les dones' },
  { slug: 'migracions', label: 'Migracions' },
  { slug: 'periferies-imperialisme', label: "Perifèries de l'imperialisme" },
  { slug: 'rebellies', label: 'Rebel·lies' },
  { slug: 'violencies', label: 'Violències' },
  { slug: 'miscel-lania', label: 'Miscel·lània' },
  { slug: 'entrevistes', label: 'Entrevistes' },
  { slug: 'ressenyes', label: 'Ressenyes' },
] as const

export function getEditorialCommittee(): EditorialMember[] {
  return siteData.editorialCommittee ?? []
}

export function getArticles(): Omit<Article, 'content'>[] {
  return [...siteData.articles].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )
}

export function getArticleBySlug(slug: string): Omit<Article, 'content'> | undefined {
  return siteData.articles.find((a) => a.slug === slug)
}

export async function getArticleContent(slug: string, locale = 'ca'): Promise<string | null> {
  if (locale !== 'ca') {
    try {
      const mod = await import(`../content/i18n/${locale}/articles/${slug}.json`)
      return (mod.default as { content: string }).content
    } catch {
      /* fall through to Catalan */
    }
  }
  try {
    const mod = await import(`../content/articles/${slug}.json`)
    return (mod.default as { content: string }).content
  } catch {
    return null
  }
}

export function getArticlesBySection(sectionSlug: string): Omit<Article, 'content'>[] {
  return getArticles().filter((a) =>
    a.categories.some((c) => c.slug === sectionSlug),
  )
}

export function getArticlesByTag(tagSlug: string): Omit<Article, 'content'>[] {
  const issue = siteData.issues?.find((i) => i.slug === tagSlug)
  if (issue) {
    const slugSet = new Set(issue.articleSlugs)
    return getArticles().filter((a) => slugSet.has(a.slug))
  }
  return getArticles().filter((a) => a.tags.some((t) => t.slug === tagSlug))
}

export function getSections(): Section[] {
  return siteData.sections
}

export function getSection(slug: string): Section | undefined {
  return siteData.sections.find((s) => s.slug === slug)
}

export function getSectionColor(slug: string): string {
  return SECTION_COLORS[slug] ?? '#c0392b'
}

export function getIssues(): Issue[] {
  return siteData.issues ?? []
}

export function getIssue(slug: string): Issue | undefined {
  return siteData.issues?.find((i) => i.slug === slug)
}

export function getAuthors(): Author[] {
  const articleCounts = new Map<string, number>()
  for (const article of siteData.articles) {
    if (article.author.slug === 'rafecadmin') continue
    articleCounts.set(
      article.author.slug,
      (articleCounts.get(article.author.slug) ?? 0) + 1,
    )
  }

  const registry = new Map(
    (siteData.authors ?? []).map((a) => [a.slug, a]),
  )

  const slugs = new Set([...articleCounts.keys(), ...registry.keys()])

  return [...slugs]
    .map((slug) => {
      const fromRegistry = registry.get(slug)
      const fromArticle = siteData.articles.find((a) => a.author.slug === slug)?.author
      return {
        id: fromRegistry?.id ?? fromArticle?.id,
        name: fromRegistry?.name ?? fromArticle?.name ?? slug,
        slug,
        description: fromRegistry?.description || fromArticle?.description || '',
        avatar: fromRegistry?.avatar ?? fromArticle?.avatar ?? null,
        link: fromRegistry?.link,
        articleCount: articleCounts.get(slug) ?? 0,
      }
    })
    .filter((a) => a.articleCount > 0)
    .sort((a, b) => a.name.localeCompare(b.name, 'ca'))
}

export function getAuthor(slug: string): (Author & { articles: Omit<Article, 'content'>[] }) | undefined {
  const articles = getArticles().filter((a) => a.author.slug === slug)
  if (articles.length === 0) return undefined

  const registry = siteData.authors?.find((a) => a.slug === slug)
  const base = articles[0].author

  return {
    ...base,
    name: registry?.name ?? base.name,
    description: registry?.description || base.description || '',
    avatar: registry?.avatar ?? base.avatar ?? null,
    articles,
  }
}

import type { Locale } from '@/i18n/types'

const DATE_LOCALES: Record<Locale, string> = {
  ca: 'ca-ES',
  es: 'es-ES',
  en: 'en-GB',
  de: 'de-DE',
}

export function formatDate(dateStr: string, locale: Locale = 'ca'): string {
  return new Date(dateStr).toLocaleDateString(DATE_LOCALES[locale], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function titleCase(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
}
