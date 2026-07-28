import { Link, useParams } from 'react-router-dom'
import { getMergedAuthor, getMergedAuthors } from '@/admin/articlesStore'
import { useAdminArticles } from '@/admin/useAdminArticles'
import { VISUALS } from '@/data/site'
import { useLanguage } from '@/i18n/LanguageContext'
import { useContent } from '@/i18n/useContent'
import { localizeArticle } from '@/hooks/useLocalizedArticle'
import { PageHero } from '@/components/ui/PageHero'
import { ArticleCard } from '@/components/ui/ArticleCard'
import { SeoHead } from '@/seo/SeoHead'
import { collectionPageSchema, organizationSchema, personSchema } from '@/seo/schema'
import { pageTitle, truncateDescription } from '@/seo/config'

function useMergedAuthors() {
  useAdminArticles()
  const content = useContent()
  return getMergedAuthors().map((author) => ({
    ...author,
    description: content.authors[author.slug]?.description || author.description,
  }))
}

export function AuthorsPage() {
  const { t } = useLanguage()
  const authors = useMergedAuthors()

  return (
    <>
      <SeoHead
        title={pageTitle(t.pages.authors.title)}
        description={truncateDescription(t.pages.authors.subtitle)}
        path="/autors"
        image={VISUALS.authors}
        jsonLd={[
          organizationSchema(),
          collectionPageSchema(t.pages.authors.title, '/autors', t.pages.authors.subtitle),
        ]}
      />
      <PageHero
        label={t.nav.authors}
        title={t.pages.authors.title}
        subtitle={t.pages.authors.subtitle}
        image={VISUALS.authors}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 md:py-28 bg-paper">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {authors.map((author) => (
            <Link key={author.slug} to={`/autors/${author.slug}`} className="premium-card group p-8 rounded-2xl block">
              <div className="flex items-start gap-5">
                {author.avatar && (
                  <img src={author.avatar} alt={author.name} className="w-16 h-16 rounded-full object-cover shrink-0 ring-2 ring-paper-dark" loading="lazy" />
                )}
                <div>
                  <h2 className="font-display text-xl font-semibold group-hover:text-accent transition-colors duration-300">{author.name}</h2>
                  {(author.articleCount ?? 0) > 0 && (
                    <p className="font-ui text-xs tracking-wider uppercase text-ink-muted mt-1">
                      {author.articleCount} {author.articleCount !== 1 ? t.pages.authors.articles : t.pages.authors.article}
                    </p>
                  )}
                </div>
              </div>
              {author.description && (
                <p className="mt-5 font-ui text-sm font-light text-ink-muted leading-relaxed line-clamp-4">{author.description}</p>
              )}
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}

export function AuthorPage() {
  const { slug } = useParams<{ slug: string }>()
  const { t } = useLanguage()
  const content = useContent()
  useAdminArticles()
  const authorData = slug ? getMergedAuthor(slug) : undefined

  if (!authorData) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-32 text-center">
        <h1 className="font-display text-3xl font-semibold mb-4">{t.pages.authors.notFound}</h1>
        <Link to="/autors" className="btn-outline text-ink inline-flex">{t.pages.authors.viewAll}</Link>
      </div>
    )
  }

  const description = content.authors[slug!]?.description || authorData.description
  const articles = authorData.articles.map((a) => localizeArticle(a, content))

  return (
    <>
      <SeoHead
        title={pageTitle(authorData.name)}
        description={truncateDescription(description ?? t.pages.authors.subtitle)}
        path={`/autors/${slug}`}
        image={authorData.avatar ?? VISUALS.authors}
        type="profile"
        jsonLd={[
          organizationSchema(),
          personSchema(authorData.name, slug!, description),
        ]}
      />
      <PageHero
        label={t.nav.authors}
        title={authorData.name}
        subtitle={description?.slice(0, 180) + (description && description.length > 180 ? '…' : '')}
        image={VISUALS.authors}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 md:py-28 bg-paper">
        <div className="flex items-start gap-6 mb-12 max-w-2xl">
          {authorData.avatar && (
            <img src={authorData.avatar} alt={authorData.name} className="w-24 h-24 rounded-full object-cover ring-2 ring-paper-dark shrink-0" loading="lazy" />
          )}
          {description && (
            <p className="font-ui text-lg font-light text-ink-muted leading-relaxed">{description}</p>
          )}
        </div>
        <h2 className="font-display text-3xl font-semibold mb-8">{t.common.authorsArticles}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
          {articles.map((a, i) => <ArticleCard key={a.id} article={a} index={i} />)}
        </div>
      </div>
    </>
  )
}
