import { Link, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { formatDate, VISUALS } from '@/data/site'
import { getMergedArticleContent } from '@/admin/articlesStore'
import { useLanguage, useSectionLabel } from '@/i18n/LanguageContext'
import { useLocalizedArticle, useLocalizedArticles } from '@/hooks/useLocalizedArticle'
import { PageHero } from '@/components/ui/PageHero'
import { SectionTag } from '@/components/ui/SectionTag'
import { ArticleCard } from '@/components/ui/ArticleCard'
import { sanitizeArticleHtml } from '@/utils/html'
import { SeoHead } from '@/seo/SeoHead'
import { articleSchema, breadcrumbSchema, organizationSchema } from '@/seo/schema'
import { pageTitle, truncateDescription } from '@/seo/config'
import { formatArticleTitle } from '@/utils/articleTitle'

export function ArticlePage() {
  const { slug } = useParams<{ slug: string }>()
  const { t, locale } = useLanguage()
  const article = useLocalizedArticle(slug ?? '')
  const primarySection = article?.categories[0]?.slug ?? ''
  const sectionLabel = useSectionLabel(primarySection)
  const [html, setHtml] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    getMergedArticleContent(slug, locale).then((body) => {
      setHtml(body)
      setLoading(false)
    })
  }, [slug, locale])

  if (!article) {
    return (
      <>
        <SeoHead title={pageTitle(t.pages.article.notFound)} description={t.pages.article.notFound} path={`/articles/${slug ?? ''}`} noindex />
        <div className="mx-auto max-w-7xl px-4 py-32 text-center">
          <h1 className="font-display text-3xl font-semibold mb-4">{t.pages.article.notFound}</h1>
          <Link to="/" className="btn-outline text-ink inline-flex">{t.pages.article.back}</Link>
        </div>
      </>
    )
  }

  const allArticles = useLocalizedArticles()
  const related = allArticles
    .filter((a) => a.slug !== article.slug && a.categories.some((c) => article.categories.some((ac) => ac.slug === c.slug)))
    .slice(0, 3)

  const breadcrumbs = [
    { name: 'Ràfec', path: '/' },
    ...(primarySection ? [{ name: sectionLabel, path: `/seccions/${primarySection}` }] : []),
    { name: article.title, path: `/articles/${article.slug}` },
  ]

  return (
    <article>
      <SeoHead
        title={pageTitle(article.title)}
        description={truncateDescription(article.excerpt)}
        path={`/articles/${article.slug}`}
        image={article.coverImage}
        type="article"
        publishedTime={article.date}
        modifiedTime={article.date}
        author={article.author.name}
        jsonLd={[
          organizationSchema(),
          breadcrumbSchema(breadcrumbs),
          articleSchema({
            title: article.title,
            description: article.excerpt,
            slug: article.slug,
            datePublished: article.date,
            authorName: article.author.name,
            authorSlug: article.author.slug,
            image: article.coverImage,
            sectionName: primarySection ? sectionLabel : undefined,
          }),
        ]}
      />
      <PageHero
        label={formatDate(article.date, locale)}
        title={formatArticleTitle(article.title)}
        titleClassName="font-article-title"
        subtitle={article.excerpt.slice(0, 220) + (article.excerpt.length > 220 ? '…' : '')}
        image={article.coverImage ?? VISUALS.hero}
      />
      <div className="bg-cream border-b border-paper-dark/60">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center gap-4">
          <div className="flex flex-wrap gap-2">
            {article.categories.map((cat) => (
              <SectionTag key={cat.slug} slug={cat.slug} name={cat.name} size="md" />
            ))}
          </div>
          <Link to={`/autors/${article.author.slug}`} className="inline-flex items-center gap-3 group ml-auto">
            {article.author.avatar && (
              <img src={article.author.avatar} alt={article.author.name} className="w-9 h-9 rounded-full object-cover ring-2 ring-paper-dark" loading="lazy" />
            )}
            <span className="font-ui text-sm text-ink-muted group-hover:text-accent transition-colors duration-300">{article.author.name}</span>
          </Link>
        </div>
      </div>

      <div className="bg-paper py-16 md:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="flex justify-center py-24">
              <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            </div>
          ) : html ? (
            <div className="prose-article" dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(html) }} />
          ) : (
            <p className="text-ink-muted text-center font-ui">{t.pages.article.loadError}</p>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="bg-cream py-20 md:py-28 border-t border-paper-dark/60">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-3xl md:text-4xl font-semibold mb-10">{t.pages.article.moreArticles}</h2>
            <div className="grid sm:grid-cols-3 gap-8 md:gap-10">
              {related.map((a, i) => <ArticleCard key={a.id} article={a} index={i} />)}
            </div>
          </div>
        </section>
      )}
    </article>
  )
}
