import type { Article, Author, Category } from '@/types'
import { siteData, NAV_SECTIONS } from '@/data/site'
import { RAFEC_ADMIN_STORAGE } from './config'

export interface ArticleDraft {
  title: string
  excerpt: string
  authorName: string
  coverImage?: string
  content: string
  sectionSlug: string
}

export interface StoredArticle extends ArticleDraft {
  id: string
  slug: string
  date: string
  modified: string
}

export interface ArticleOverride extends Partial<ArticleDraft> {
  modified?: string
}

export interface ArticlesAdminState {
  overrides: Record<string, ArticleOverride>
  created: StoredArticle[]
  deletedSlugs: string[]
}

const EMPTY_STATE: ArticlesAdminState = {
  overrides: {},
  created: [],
  deletedSlugs: [],
}

const CHANGE_EVENT = 'rafec-admin-articles-change'

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'article'
}

function authorSlugFromName(name: string): string {
  return slugify(name) || 'autor'
}

function wrapContent(body: string): string {
  const trimmed = body.trim()
  if (!trimmed) return ''
  if (/<[a-z][\s\S]*>/i.test(trimmed)) {
    return trimmed
  }
  return trimmed
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p class="wp-block-paragraph">${p.replace(/\n/g, '<br />')}</p>`)
    .join('\n\n')
}

function readState(): ArticlesAdminState {
  if (typeof window === 'undefined') return EMPTY_STATE
  try {
    const raw = localStorage.getItem(RAFEC_ADMIN_STORAGE.articles)
    if (!raw) return EMPTY_STATE
    const parsed = JSON.parse(raw) as ArticlesAdminState
    return {
      overrides: parsed.overrides ?? {},
      created: Array.isArray(parsed.created) ? parsed.created : [],
      deletedSlugs: Array.isArray(parsed.deletedSlugs) ? parsed.deletedSlugs : [],
    }
  } catch {
    return EMPTY_STATE
  }
}

function writeState(state: ArticlesAdminState): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(RAFEC_ADMIN_STORAGE.articles, JSON.stringify(state))
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

function sectionCategory(slug: string): Category {
  const section = siteData.sections.find((s) => s.slug === slug)
  return {
    id: section?.id ?? 0,
    name: section?.name ?? slug,
    slug,
  }
}

function toPublicArticle(stored: StoredArticle): Omit<Article, 'content'> {
  const authorSlug = authorSlugFromName(stored.authorName)
  const category = sectionCategory(stored.sectionSlug)
  return {
    id: stored.id.split('-').reduce((acc, part) => acc + part.charCodeAt(0), 0),
    slug: stored.slug,
    authorSlug,
    title: stored.title,
    excerpt: stored.excerpt,
    date: stored.date,
    modified: stored.modified,
    coverImage: stored.coverImage ?? null,
    author: {
      name: stored.authorName,
      slug: authorSlug,
      avatar: null,
    },
    categories: [category],
    tags: [{ id: 0, name: 'Número 01', slug: 'numero-01' }],
    link: `/articles/${stored.slug}`,
  }
}

function applyOverride(
  article: Omit<Article, 'content'>,
  override: ArticleOverride,
): Omit<Article, 'content'> {
  const authorName = override.authorName ?? article.author.name
  const authorSlug = authorSlugFromName(authorName)
  const sectionSlug = override.sectionSlug ?? article.categories[0]?.slug ?? 'miscel-lania'

  return {
    ...article,
    title: override.title ?? article.title,
    excerpt: override.excerpt ?? article.excerpt,
    coverImage: override.coverImage === undefined ? article.coverImage : override.coverImage ?? null,
    modified: override.modified ?? article.modified,
    authorSlug,
    author: {
      ...article.author,
      name: authorName,
      slug: authorSlug,
    },
    categories: [sectionCategory(sectionSlug)],
  }
}

export function getAdminState(): ArticlesAdminState {
  return readState()
}

export function subscribeArticlesAdmin(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined
  window.addEventListener(CHANGE_EVENT, listener)
  return () => window.removeEventListener(CHANGE_EVENT, listener)
}

export function getMergedArticles(): Omit<Article, 'content'>[] {
  const state = readState()
  const deleted = new Set(state.deletedSlugs)

  const base = siteData.articles
    .filter((a) => !deleted.has(a.slug))
    .map((a) => {
      const override = state.overrides[a.slug]
      return override ? applyOverride(a, override) : a
    })

  const created = state.created.map(toPublicArticle)
  return [...created, ...base].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )
}

export function getMergedArticleBySlug(slug: string): Omit<Article, 'content'> | undefined {
  return getMergedArticles().find((a) => a.slug === slug)
}

export async function getMergedArticleContent(slug: string, locale = 'ca'): Promise<string | null> {
  const state = readState()
  const created = state.created.find((a) => a.slug === slug)
  if (created) {
    return wrapContent(created.content)
  }

  const overrideContent = state.overrides[slug]?.content
  if (overrideContent !== undefined) {
    return wrapContent(overrideContent)
  }

  if (locale !== 'ca') {
    try {
      const mod = await import(`../content/i18n/${locale}/articles/${slug}.json`)
      return (mod.default as { content: string }).content
    } catch {
      /* fall through */
    }
  }
  try {
    const mod = await import(`../content/articles/${slug}.json`)
    return (mod.default as { content: string }).content
  } catch {
    return null
  }
}

export function getArticleForEdit(slug: string | null): {
  draft: ArticleDraft
  editingSlug: string | null
  editingId: string | null
} {
  const empty: ArticleDraft = {
    title: '',
    excerpt: '',
    authorName: '',
    coverImage: undefined,
    content: '',
    sectionSlug: NAV_SECTIONS[0]?.slug ?? 'miscel-lania',
  }

  if (!slug) {
    return { draft: empty, editingSlug: null, editingId: null }
  }

  const state = readState()
  const created = state.created.find((a) => a.slug === slug)
  if (created) {
    return {
      draft: {
        title: created.title,
        excerpt: created.excerpt,
        authorName: created.authorName,
        coverImage: created.coverImage,
        content: created.content,
        sectionSlug: created.sectionSlug,
      },
      editingSlug: slug,
      editingId: created.id,
    }
  }

  const base = siteData.articles.find((a) => a.slug === slug)
  if (!base) {
    return { draft: empty, editingSlug: slug, editingId: null }
  }

  const override = state.overrides[slug] ?? {}
  return {
    draft: {
      title: override.title ?? base.title,
      excerpt: override.excerpt ?? base.excerpt,
      authorName: override.authorName ?? base.author.name,
      coverImage: override.coverImage ?? base.coverImage ?? undefined,
      content: override.content ?? '',
      sectionSlug: override.sectionSlug ?? base.categories[0]?.slug ?? 'miscel-lania',
    },
    editingSlug: slug,
    editingId: null,
  }
}

export async function loadArticleBodyForEdit(slug: string): Promise<string> {
  const state = readState()
  const created = state.created.find((a) => a.slug === slug)
  if (created) return created.content

  const overrideContent = state.overrides[slug]?.content
  if (overrideContent) return overrideContent

  try {
    const mod = await import(`../content/articles/${slug}.json`)
    const html = (mod.default as { content: string }).content
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  } catch {
    return ''
  }
}

function uniqueSlug(base: string, ignoreSlug?: string): string {
  const existing = new Set(getMergedArticles().map((a) => a.slug))
  if (ignoreSlug) existing.delete(ignoreSlug)
  if (!existing.has(base)) return base
  let i = 2
  while (existing.has(`${base}-${i}`)) i += 1
  return `${base}-${i}`
}

export function publishArticle(
  draft: ArticleDraft,
  editingSlug: string | null,
  editingId: string | null,
): StoredArticle {
  const state = readState()
  const now = new Date().toISOString()
  const normalized: ArticleDraft = {
    ...draft,
    title: draft.title.trim() || 'Sense títol',
    excerpt: draft.excerpt.trim(),
    authorName: draft.authorName.trim() || 'Ràfec',
    content: draft.content.trim(),
    sectionSlug: draft.sectionSlug || 'miscel-lania',
  }

  if (editingId) {
    const idx = state.created.findIndex((a) => a.id === editingId)
    if (idx >= 0) {
      const slug = uniqueSlug(slugify(normalized.title), state.created[idx].slug)
      const updated: StoredArticle = {
        ...state.created[idx],
        ...normalized,
        slug,
        modified: now,
      }
      const created = [...state.created]
      created[idx] = updated
      writeState({ ...state, created })
      return updated
    }
  }

  if (editingSlug && !editingId) {
    const override: ArticleOverride = {
      ...normalized,
      modified: now,
    }
    writeState({
      ...state,
      overrides: { ...state.overrides, [editingSlug]: override },
    })
    const merged = getMergedArticleBySlug(editingSlug)!
    return {
      id: editingSlug,
      slug: editingSlug,
      ...normalized,
      date: merged.date,
      modified: now,
    }
  }

  const slug = uniqueSlug(slugify(normalized.title))
  const post: StoredArticle = {
    id: crypto.randomUUID(),
    slug,
    ...normalized,
    date: now,
    modified: now,
  }
  writeState({ ...state, created: [post, ...state.created] })
  return post
}

export function removeArticle(slug: string): void {
  const state = readState()
  const createdIdx = state.created.findIndex((a) => a.slug === slug)
  if (createdIdx >= 0) {
    const created = state.created.filter((a) => a.slug !== slug)
    writeState({ ...state, created })
    return
  }

  const overrides = { ...state.overrides }
  delete overrides[slug]
  const deletedSlugs = state.deletedSlugs.includes(slug)
    ? state.deletedSlugs
    : [...state.deletedSlugs, slug]

  writeState({ ...state, overrides, deletedSlugs })
}

export function sectionOptions() {
  return NAV_SECTIONS.map((s) => ({ slug: s.slug, label: s.label }))
}

export function getMergedAuthors(): Author[] {
  const articles = getMergedArticles()
  const articleCounts = new Map<string, number>()
  for (const article of articles) {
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
      const fromArticle = articles.find((a) => a.author.slug === slug)?.author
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

export function getMergedAuthor(slug: string): (Author & { articles: Omit<Article, 'content'>[] }) | undefined {
  const articles = getMergedArticles().filter((a) => a.author.slug === slug)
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
