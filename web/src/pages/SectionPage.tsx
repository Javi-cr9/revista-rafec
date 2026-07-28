import { Link, useParams } from 'react-router-dom'
import { getSection, getSectionColor, getSectionHero } from '@/data/site'
import { useLanguage, useSectionLabel } from '@/i18n/LanguageContext'
import { useContent } from '@/i18n/useContent'
import { useLocalizedArticles } from '@/hooks/useLocalizedArticle'
import { PageHero } from '@/components/ui/PageHero'
import { ArticleCard } from '@/components/ui/ArticleCard'
import { SeoHead } from '@/seo/SeoHead'
import { breadcrumbSchema, collectionPageSchema, organizationSchema } from '@/seo/schema'
import { pageTitle, truncateDescription } from '@/seo/config'

export function SectionPage() {
  const { slug } = useParams<{ slug: string }>()
  const { t } = useLanguage()
  const content = useContent()
  const label = useSectionLabel(slug ?? '')
  const section = slug ? getSection(slug) : undefined
  const articles = useLocalizedArticles().filter((a) =>
    slug ? a.categories.some((c) => c.slug === slug) : false,
  )
  const intro = slug ? content.sections.intro[slug] : undefined
  const description = intro?.join(' ') ?? t.pages.sections.subtitle

  if (!section || !slug) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-32 text-center">
        <Link to="/seccions" className="btn-outline text-ink inline-flex">{t.pages.sections.title}</Link>
      </div>
    )
  }

  const color = getSectionColor(section.slug)

  return (
    <>
      <SeoHead
        title={pageTitle(label)}
        description={truncateDescription(description)}
        path={`/seccions/${slug}`}
        image={getSectionHero(slug)}
        jsonLd={[
          organizationSchema(),
          breadcrumbSchema([
            { name: 'Ràfec', path: '/' },
            { name: t.pages.sections.title, path: '/seccions' },
            { name: label, path: `/seccions/${slug}` },
          ]),
          collectionPageSchema(label, `/seccions/${slug}`, description),
        ]}
      />
      <PageHero
        label={t.nav.sections}
        title={label}
        subtitle={
          articles.length > 0
            ? `${articles.length} ${articles.length !== 1 ? t.pages.sections.articles : t.pages.sections.article}`
            : t.pages.sections.comingSoon
        }
        image={getSectionHero(slug)}
        accent={color}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 md:py-28 bg-paper">
        {intro && intro.length > 0 && (
          <div className="section-intro max-w-3xl mb-14 md:mb-20">
            {intro.map((paragraph, index) => (
              <p
                key={index}
                className={
                  index === 0
                    ? 'font-body text-xl md:text-[1.35rem] leading-relaxed text-ink mb-5'
                    : 'font-body text-lg leading-[1.75] text-ink-muted'
                }
              >
                {paragraph}
              </p>
            ))}
          </div>
        )}
        {articles.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            {articles.map((a, i) => <ArticleCard key={a.id} article={a} index={i} />)}
          </div>
        ) : (
          <div className="text-center py-20 premium-card rounded-2xl">
            <p className="font-ui text-lg text-ink-muted mb-6">{content.sections.underConstruction}</p>
            <Link to="/" className="btn-outline text-ink inline-flex">{t.pages.article.back}</Link>
          </div>
        )}
      </div>
    </>
  )
}
