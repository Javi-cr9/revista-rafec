import { Link } from 'react-router-dom'
import { getSections, getSectionColor, getSectionHero, VISUALS } from '@/data/site'
import { useLanguage, useSectionLabel } from '@/i18n/LanguageContext'
import { PageHero } from '@/components/ui/PageHero'
import { SeoHead } from '@/seo/SeoHead'
import { collectionPageSchema, organizationSchema } from '@/seo/schema'
import { pageTitle, truncateDescription } from '@/seo/config'

export function SectionsIndexPage() {
  const { t } = useLanguage()
  const sections = getSections()

  return (
    <>
      <SeoHead
        title={pageTitle(t.pages.sections.title)}
        description={truncateDescription(t.pages.sections.subtitle)}
        path="/seccions"
        image={VISUALS.sections}
        jsonLd={[
          organizationSchema(),
          collectionPageSchema(t.pages.sections.title, '/seccions', t.pages.sections.subtitle),
        ]}
      />
      <PageHero
        label={t.home.explore}
        title={t.pages.sections.title}
        subtitle={t.pages.sections.subtitle}
        image={VISUALS.sections}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 md:py-28 bg-paper">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sections.map((section) => (
            <SectionCard key={section.slug} slug={section.slug} count={section.count} color={getSectionColor(section.slug)} />
          ))}
        </div>
      </div>
    </>
  )
}

function SectionCard({ slug, count, color }: { slug: string; count: number; color: string }) {
  const label = useSectionLabel(slug)
  const { t } = useLanguage()
  const hero = getSectionHero(slug)

  return (
    <Link
      to={`/seccions/${slug}`}
      className="premium-card group rounded-2xl block overflow-hidden"
    >
      <div className="relative aspect-[16/9] overflow-hidden">
        <img
          src={hero}
          alt={label}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-transparent" />
        <div
          className="absolute inset-0 opacity-30 mix-blend-multiply"
          style={{ background: `linear-gradient(135deg, ${color}88 0%, transparent 60%)` }}
        />
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <h2 className="font-display text-xl md:text-2xl font-semibold text-cream group-hover:text-gold transition-colors duration-300 leading-snug">
            {label}
          </h2>
          <p className="font-ui text-xs tracking-wider uppercase text-cream/70 mt-2">
            {count > 0 ? `${count} ${count !== 1 ? t.pages.sections.articles : t.pages.sections.article}` : t.pages.sections.comingSoon}
          </p>
        </div>
      </div>
    </Link>
  )
}
