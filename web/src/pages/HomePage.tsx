import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { getSections, getSectionColor, SITE, VISUALS } from '@/data/site'
import { useLanguage, useSectionLabel } from '@/i18n/LanguageContext'
import { useContent } from '@/i18n/useContent'
import { useEditableTranslations } from '@/admin/useEditableTranslations'
import { EditableText } from '@/components/admin/EditableText'
import { useLocalizedArticles } from '@/hooks/useLocalizedArticle'
import { RafecLogo } from '@/components/brand/RafecLogo'
import { ArticleCard } from '@/components/ui/ArticleCard'
import { ArticleTitle } from '@/components/ui/ArticleTitle'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { FeaturePillar } from '@/components/ui/FeaturePillar'
import { SeoHead } from '@/seo/SeoHead'
import { organizationSchema, websiteSchema } from '@/seo/schema'
import { pageTitle, truncateDescription } from '@/seo/config'
import { heroTransition, revealTransition, staggerViewport } from '@/utils/motion'

const PILLAR_ICONS = [
  <svg key="0" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
  <svg key="1" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>,
  <svg key="2" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>,
  <svg key="3" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>,
  <svg key="4" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  <svg key="5" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>,
]

export function HomePage() {
  const { t } = useEditableTranslations()
  const content = useContent()
  const articles = useLocalizedArticles()
  const [featured, second, ...rest] = articles
  const sections = getSections()

  return (
    <>
      <SeoHead
        title={pageTitle(SITE.name)}
        description={truncateDescription(SITE.tagline)}
        path="/"
        image={VISUALS.hero}
        jsonLd={[organizationSchema(), websiteSchema()]}
      />
      <section className="relative min-h-[100svh] flex items-end overflow-hidden grain">
        <img src={VISUALS.hero} alt={SITE.name} className="absolute inset-0 w-full h-full object-cover scale-105" fetchPriority="high" />
        <div className="absolute inset-0 hero-overlay" />
        <div className="hero-content">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={heroTransition}
            className="flex flex-col gap-8 md:gap-10 max-w-3xl"
          >
            <span className="label-caps text-gold shrink-0">
              <EditableText path="home.heroLabel">{t.home.heroLabel}</EditableText>
            </span>
            <h1 className="sr-only">{SITE.name} — {SITE.tagline}</h1>
            <RafecLogo variant="light" className="w-auto max-w-full shrink-0" aria-hidden />
            <p className="font-display text-xl md:text-2xl lg:text-3xl font-light italic text-cream/85 leading-relaxed">
              <EditableText path="home.heroTagline" as="span">{t.home.heroTagline}</EditableText>
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/darrer-numero" className="btn-primary">{t.home.readIssue}</Link>
              <Link to="/seccions" className="btn-outline btn-outline-light">{t.home.discover}</Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-24 md:py-32 bg-paper">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading label={t.home.publications} title={t.home.latestArticles} subtitle={t.home.latestArticlesSub} />
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10">
            {featured && <div className="lg:col-span-7"><ArticleCard article={featured} variant="featured" index={0} /></div>}
            <div className="lg:col-span-5 flex flex-col gap-6">
              {[second, ...rest.slice(0, 2)].filter(Boolean).map((a, i) => (
                <ArticleCard key={a!.id} article={a!} variant="horizontal" index={i + 1} />
              ))}
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10 mt-12">
            {rest.slice(2).map((a, i) => <ArticleCard key={a.id} article={a} index={i + 4} />)}
          </div>
          <div className="mt-14 text-center">
            <Link to="/seccions" className="btn-outline text-ink">{t.home.allSections}</Link>
          </div>
        </div>
      </section>

      {second && (
        <section className="relative py-24 md:py-32 overflow-hidden grain">
          <img src={second.coverImage ?? VISUALS.texture} alt={second.title} className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-ink/85" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
              <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={staggerViewport} transition={revealTransition(0)}>
                <span className="label-caps text-gold block mb-6">{t.home.dontMiss}</span>
                <ArticleTitle title={second.title} as="h2" className="text-4xl md:text-5xl text-cream leading-tight mb-6" />
                <p className="font-ui text-base font-light text-paper/65 leading-relaxed mb-8 line-clamp-4">{second.excerpt}</p>
                <div className="flex flex-wrap gap-3 mb-8">
                  {t.home.tags.map((tag) => (
                    <span key={tag} className="font-ui text-xs tracking-wider uppercase px-4 py-1.5 rounded-full border border-gold/30 text-gold">{tag}</span>
                  ))}
                </div>
                <Link to={`/articles/${second.slug}`} className="btn-primary">{t.home.readArticle}</Link>
              </motion.div>
              {second.coverImage && (
                <motion.img initial={{ opacity: 0, scale: 0.98 }} whileInView={{ opacity: 1, scale: 1 }} viewport={staggerViewport} transition={revealTransition(1)} src={second.coverImage} alt={second.title} loading="lazy" className="w-full aspect-[4/3] object-cover rounded-2xl shadow-premium" />
              )}
            </div>
          </div>
        </section>
      )}

      <section className="py-24 md:py-32 bg-cream">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading label={t.home.explore} title={t.home.ourSections} subtitle={t.home.ourSectionsSub} align="center" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {sections.map((section, i) => (
              <SectionCard key={section.slug} slug={section.slug} count={section.count} color={getSectionColor(section.slug)} index={i} />
            ))}
          </div>
        </div>
      </section>

      <section className="section-dark py-24 md:py-32 relative grain">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading label={t.home.editorialEssence} title={t.home.rigorTitle} subtitle={t.home.rigorSub} align="center" light />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10 md:gap-12">
            {t.pillars.map((pillar, i) => (
              <FeaturePillar key={pillar.title} title={pillar.title} description={pillar.description} icon={PILLAR_ICONS[i]} index={i} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 md:py-32 bg-paper-warm overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center mb-20">
            <div>
              <span className="label-caps text-accent block mb-4">{t.home.textureLabel}</span>
              <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-semibold text-ink leading-[1.05] mb-6">{t.home.textureTitle}</h2>
              <p className="font-ui text-lg font-light text-ink-muted leading-relaxed">{t.home.textureSub}</p>
            </div>
            <img src={VISUALS.texture} alt={t.home.textureTitle} loading="lazy" className="w-full aspect-[4/3] object-cover rounded-2xl shadow-premium" />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {t.texturePoints.map((point) => (
              <div key={point.title}>
                <h3 className="font-display text-xl font-semibold text-ink mb-3">{point.title}</h3>
                <p className="font-ui text-sm font-light text-ink-muted leading-relaxed">{point.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 md:py-32 bg-ink-soft relative grain">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <blockquote className="font-display text-3xl md:text-4xl lg:text-5xl font-light italic text-cream/90 leading-snug">{t.home.quote}</blockquote>
          <p className="mt-8 label-caps text-gold">{t.home.quoteAuthor}</p>
        </div>
      </section>

      <section className="py-24 md:py-32 bg-cream">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="premium-card rounded-3xl overflow-hidden">
            <div className="grid lg:grid-cols-2">
              <div className="p-10 md:p-14 lg:p-16 flex flex-col justify-center">
                <span className="label-caps text-accent mb-4">{t.home.latestIssueLabel}</span>
                <h2 className="font-display text-5xl md:text-6xl font-semibold text-ink mb-6">{content.issues['numero-01']}</h2>
                <p className="font-ui text-base font-light text-ink-muted leading-relaxed mb-8 max-w-md">{t.home.latestIssueSub}</p>
                <div className="flex flex-wrap gap-4">
                  <a href={SITE.pdfUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">{t.home.openPdf}</a>
                  <Link to="/numero/numero-01" className="btn-outline text-ink">{t.home.viewArticles}</Link>
                </div>
              </div>
              <div className="relative bg-paper-warm flex items-center justify-center p-10 md:p-14 min-h-[320px]">
                <img src={VISUALS.issueCover} alt={content.issues['numero-01']} loading="lazy" className="max-w-sm w-full rounded-lg shadow-premium hover:scale-[1.02] transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative py-28 md:py-36 overflow-hidden grain">
        <img src={VISUALS.hero} alt={SITE.name} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-ink/80" />
        <div className="relative mx-auto max-w-4xl px-4 text-center">
          <SectionHeading title={t.home.ctaTitle} subtitle={t.home.ctaSub} align="center" light />
          <div className="flex flex-wrap justify-center gap-4 -mt-6">
            <Link to="/darrer-numero" className="btn-primary">{t.home.readIssue}</Link>
            <Link to="/contacte" className="btn-outline btn-outline-light">{t.home.collaborate}</Link>
          </div>
        </div>
      </section>
    </>
  )
}

function SectionCard({ slug, count, color, index }: { slug: string; count: number; color: string; index: number }) {
  const label = useSectionLabel(slug)
  const { t } = useLanguage()
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={staggerViewport} transition={revealTransition(index)}>
      <Link to={`/seccions/${slug}`} className="premium-card group flex items-center justify-between p-6 rounded-2xl" style={{ borderLeft: `3px solid ${color}` }}>
        <span className="font-display text-lg md:text-xl font-medium text-ink group-hover:text-accent transition-colors pr-4">{label}</span>
        <span className="font-ui text-xs text-ink-muted shrink-0">{count > 0 ? `${count}` : t.common.comingSoon.slice(0, 1)}</span>
      </Link>
    </motion.div>
  )
}
