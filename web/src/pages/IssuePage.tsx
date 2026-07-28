import { Link, useParams } from 'react-router-dom'
import { getIssue, VISUALS } from '@/data/site'
import { useLanguage } from '@/i18n/LanguageContext'
import { useContent } from '@/i18n/useContent'
import { useLocalizedArticles } from '@/hooks/useLocalizedArticle'
import { PageHero } from '@/components/ui/PageHero'
import { ArticleCard } from '@/components/ui/ArticleCard'
import { SeoHead } from '@/seo/SeoHead'
import { collectionPageSchema, organizationSchema } from '@/seo/schema'
import { pageTitle, truncateDescription } from '@/seo/config'

export function IssuePage() {
  const { slug } = useParams<{ slug: string }>()
  const { t } = useLanguage()
  const content = useContent()
  const issue = slug ? getIssue(slug) : undefined
  const articles = useLocalizedArticles().filter((a) =>
    slug ? a.tags.some((tag) => tag.slug === slug) : false,
  )

  if (!issue || !slug) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-32 text-center">
        <h1 className="font-display text-3xl font-semibold mb-4">{t.pages.issue.notFound}</h1>
        <Link to="/darrer-numero" className="btn-outline text-ink inline-flex">{t.pages.issue.back}</Link>
      </div>
    )
  }

  const issueName = content.issues[slug] ?? issue.name
  const issueDescription =
    articles.length > 0
      ? `${issueName} — ${articles.length} ${t.pages.sections.articles}`
      : t.pages.issue.comingSoon

  return (
    <>
      <SeoHead
        title={pageTitle(issueName)}
        description={truncateDescription(issueDescription)}
        path={`/numero/${slug}`}
        image={VISUALS.issue}
        jsonLd={[
          organizationSchema(),
          collectionPageSchema(issueName, `/numero/${slug}`, issueDescription),
        ]}
      />
      <PageHero
        label={t.pages.issue.publication}
        title={issueName}
        subtitle={
          articles.length > 0
            ? `${articles.length} ${t.pages.sections.articles}`
            : t.pages.issue.comingSoon
        }
        image={VISUALS.issue}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 md:py-28 bg-paper">
        {issue.pdfUrl && (
          <div className="premium-card rounded-2xl overflow-hidden mb-16">
            <div className="grid md:grid-cols-2 items-center">
              <div className="p-8 md:p-10">
                <p className="font-ui font-light text-ink-muted mb-6">{t.pages.issue.downloadPdf}</p>
                <a href={issue.pdfUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">{t.common.openPdf}</a>
              </div>
              <div className="bg-paper-warm p-8 flex justify-center">
                <img src={VISUALS.issueCover} alt={issueName} className="max-w-[200px] rounded-lg shadow-card" loading="lazy" />
              </div>
            </div>
          </div>
        )}
        {articles.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            {articles.map((a, i) => <ArticleCard key={a.id} article={a} index={i} />)}
          </div>
        ) : (
          <div className="text-center py-20 premium-card rounded-2xl">
            <p className="label-caps text-ink-muted">{t.pages.issue.comingSoon}</p>
          </div>
        )}
      </div>
    </>
  )
}
