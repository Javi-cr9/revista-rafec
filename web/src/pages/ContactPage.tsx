import { SITE, VISUALS } from '@/data/site'
import { useLanguage } from '@/i18n/LanguageContext'
import { useContent } from '@/i18n/useContent'
import { PageHero } from '@/components/ui/PageHero'
import { SeoHead } from '@/seo/SeoHead'
import { organizationSchema } from '@/seo/schema'
import { pageTitle, truncateDescription } from '@/seo/config'

const harvardUrl = SITE.social.harvardStyle ?? 'https://biblioteca.uoc.edu/ca/plana/Estil-Harvard-11th-ed/'

export function ContactPage() {
  const { t } = useLanguage()
  const c = useContent().contact

  return (
    <>
      <SeoHead
        title={pageTitle(t.pages.contact.title)}
        description={truncateDescription(t.pages.contact.subtitle)}
        path="/contacte"
        image={VISUALS.contact}
        jsonLd={[organizationSchema()]}
      />
      <PageHero
        label={t.nav.contact}
        title={t.pages.contact.title}
        subtitle={t.pages.contact.subtitle}
        image={VISUALS.contact}
      />
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-20 md:py-28 space-y-8 bg-paper">
        <section className="premium-card rounded-2xl p-8 md:p-10">
          <h2 className="font-display text-3xl font-semibold mb-6">{t.pages.contact.collab}</h2>
          <div className="space-y-4 font-ui font-light text-ink-muted leading-relaxed">
            <p>{c.collabIntro}</p>
            <p>{c.collabProcess}</p>
            <p>{c.collabReview}</p>
            <p>{c.collabReturn}</p>
          </div>
        </section>
        <section className="premium-card rounded-2xl p-8 md:p-10">
          <h2 className="font-display text-3xl font-semibold mb-6">{t.pages.contact.style}</h2>
          <ul className="space-y-4 font-ui font-light text-ink-muted">
            <li>{c.styleLength}</li>
            <li>
              <a href={harvardUrl} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                {t.common.harvardCitation}
              </a>.
            </li>
            <li>{c.styleSources}</li>
          </ul>
        </section>
        <section className="premium-card rounded-2xl p-8 md:p-10">
          <h2 className="font-display text-3xl font-semibold mb-6">{t.pages.contact.networks}</h2>
          <p className="font-ui font-light text-ink-muted mb-4">{c.socialIntro}</p>
          <div className="flex flex-col gap-3 font-ui">
            <a href={`mailto:${SITE.email}`} className="text-accent hover:underline">{SITE.email}</a>
            {SITE.social.instagram && (
              <a href={SITE.social.instagram} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                {c.instagram}
              </a>
            )}
            {SITE.social.x && (
              <a href={SITE.social.x} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                {c.x}
              </a>
            )}
          </div>
        </section>
      </div>
    </>
  )
}
