import type { Article } from '@/types'
import { useContent } from '@/i18n/useContent'
import { useAdminArticles } from '@/admin/useAdminArticles'
import { getMergedArticleBySlug, getMergedArticles } from '@/admin/articlesStore'
import type { ContentMeta } from '@/i18n/content/types'

type ArticleMeta = Omit<Article, 'content'>

export function localizeArticle(
  article: ArticleMeta,
  content: ContentMeta,
): ArticleMeta {
  const meta = content.articles[article.slug]
  const authorDesc = content.authors[article.author.slug]?.description
  return {
    ...article,
    title: meta?.title ?? article.title,
    excerpt: meta?.excerpt ?? article.excerpt,
    author: {
      ...article.author,
      description: authorDesc || article.author.description,
    },
  }
}

export function useLocalizedArticles(): ArticleMeta[] {
  const content = useContent()
  const articles = useAdminArticles()
  return articles.map((a) => localizeArticle(a, content))
}

export function useLocalizedArticle(slug: string): ArticleMeta | undefined {
  const content = useContent()
  const articles = useAdminArticles()
  const article = articles.find((a) => a.slug === slug)
  return article ? localizeArticle(article, content) : undefined
}

/** Para uso fuera de componentes React (p. ej. SEO estático limitado). */
export function getMergedArticlesList(): Omit<Article, 'content'>[] {
  return getMergedArticles()
}

export function getMergedArticle(slug: string): Omit<Article, 'content'> | undefined {
  return getMergedArticleBySlug(slug)
}
