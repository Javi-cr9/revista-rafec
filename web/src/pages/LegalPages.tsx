import { PageHero } from '@/components/ui/PageHero'
import { SITE, VISUALS } from '@/data/site'
import { useLanguage } from '@/i18n/LanguageContext'
import { useContent } from '@/i18n/useContent'
import { SeoHead } from '@/seo/SeoHead'
import { organizationSchema } from '@/seo/schema'
import { pageTitle, truncateDescription } from '@/seo/config'

interface LegalPageProps {
  title: string
  paragraphs: string[]
  path: string
}

function LegalPage({ title, paragraphs, path }: LegalPageProps) {
  const description = paragraphs[0] ?? title

  return (
    <>
      <SeoHead
        title={pageTitle(title)}
        description={truncateDescription(description)}
        path={path}
        image={VISUALS.legal}
        noindex
        jsonLd={[organizationSchema()]}
      />
      <PageHero title={title} image={VISUALS.legal} />
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-20 md:py-28 bg-paper">
        <div className="premium-card rounded-2xl p-8 md:p-12 prose-article space-y-4">
          {paragraphs.map((p, i) => (
            <p key={i}>
              {p.includes('@') && p.includes(SITE.email) ? (
                <>
                  {p.split(SITE.email)[0]}
                  <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
                  {p.split(SITE.email)[1]}
                </>
              ) : (
                p.replace(/Ràfec/g, SITE.name)
              )}
            </p>
          ))}
        </div>
      </div>
    </>
  )
}

export function LegalNoticePage() {
  const { t } = useLanguage()
  const { notice } = useContent().legal
  return <LegalPage title={t.pages.legal.notice} paragraphs={notice} path="/avis-legal" />
}

export function PrivacyPage() {
  const { t } = useLanguage()
  const { privacy } = useContent().legal
  return <LegalPage title={t.pages.legal.privacy} paragraphs={privacy} path="/privacitat" />
}

export function CookiesPage() {
  const { t } = useLanguage()
  const { cookies } = useContent().legal
  return <LegalPage title={t.pages.legal.cookies} paragraphs={cookies} path="/galetes" />
}
