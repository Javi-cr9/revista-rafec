import { Link } from 'react-router-dom'
import { getIssue, getIssues, SITE, VISUALS } from '@/data/site'
import { useLanguage } from '@/i18n/LanguageContext'
import { useContent } from '@/i18n/useContent'
import { useLocalizedArticles } from '@/hooks/useLocalizedArticle'
import { PageHero } from '@/components/ui/PageHero'
import { ArticleCard } from '@/components/ui/ArticleCard'
import { SeoHead } from '@/seo/SeoHead'
import { collectionPageSchema, organizationSchema } from '@/seo/schema'
import { pageTitle, truncateDescription } from '@/seo/config'

export function LatestIssuePage() {
  const { t } = useLanguage()
  const content = useContent()
  const issue = getIssue('numero-01')
  const articles = useLocalizedArticles().filter((a) => a.tags.some((tag) => tag.slug === 'numero-01'))
  const upcoming = getIssues().filter((i) => i.slug !== 'numero-01')

  return (
    <>
      <SeoHead
        title={pageTitle(t.pages.issue.title)}
        description={truncateDescription(t.pages.issue.subtitle)}
        path="/darrer-numero"
        image={VISUALS.issue}
        jsonLd={[
          organizationSchema(),
          collectionPageSchema(t.pages.issue.title, '/darrer-numero', t.pages.issue.subtitle),
        ]}
      />
      <PageHero
        label={t.home.latestIssueLabel}
        title={t.pages.issue.title}
        subtitle={t.pages.issue.subtitle}
        image={VISUALS.issue}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 md:py-28 bg-paper">
        <div className="premium-card rounded-3xl overflow-hidden mb-20">
          <div className="grid lg:grid-cols-2">
            <div className="p-10 md:p-14 flex flex-col justify-center">
              <span className="label-caps text-accent mb-4">{t.pages.issue.publication}</span>
              <h2 className="font-display text-5xl md:text-6xl font-semibold mb-6">{content.issues['numero-01']}</h2>
              <p className="font-ui font-light text-ink-muted leading-relaxed mb-8 max-w-md">
                {t.home.latestIssueSub}
              </p>
              <div className="flex flex-wrap gap-4">
                <a href={issue?.pdfUrl ?? SITE.pdfUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">{t.common.openPdf}</a>
                <Link to="/numero/numero-01" className="btn-outline text-ink">{t.home.viewArticles}</Link>
              </div>
            </div>
            <div className="bg-paper-warm flex items-center justify-center p-10 md:p-14 min-h-[300px]">
              <img src={VISUALS.issueCover} alt={content.issues['numero-01']} loading="lazy" className="max-w-xs w-full rounded-lg shadow-premium" />
            </div>
          </div>
        </div>

        <h3 className="font-display text-3xl font-semibold mb-10">{t.pages.issue.articlesOf}</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
          {articles.map((a, i) => <ArticleCard key={a.id} article={a} index={i} />)}
        </div>

        {upcoming.length > 0 && (
          <section className="mt-20 pt-16 border-t border-paper-dark">
            <h3 className="font-display text-2xl font-semibold mb-8">{t.pages.issue.otherIssues}</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {upcoming.map((i) => (
                <Link key={i.slug} to={`/numero/${i.slug}`} className="premium-card p-6 rounded-2xl group block">
                  <h4 className="font-display text-xl font-semibold group-hover:text-accent transition-colors duration-300">
                    {content.issues[i.slug] ?? i.name}
                  </h4>
                  <p className="font-ui text-xs tracking-wider uppercase text-ink-muted mt-2">
                    {i.articleSlugs.length > 0 ? `${i.articleSlugs.length} ${t.pages.sections.articles}` : t.pages.issue.comingSoon}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
