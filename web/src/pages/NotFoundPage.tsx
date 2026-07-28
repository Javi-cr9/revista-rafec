import { Link } from 'react-router-dom'
import { VISUALS } from '@/data/site'
import { useLanguage } from '@/i18n/LanguageContext'
import { PageHero } from '@/components/ui/PageHero'
import { SeoHead } from '@/seo/SeoHead'
import { pageTitle } from '@/seo/config'

export function NotFoundPage() {
  const { t } = useLanguage()

  return (
    <>
      <SeoHead
        title={pageTitle(t.pages.notFound.title)}
        description={t.pages.notFound.subtitle}
        path="/404"
        noindex
      />
      <PageHero
        title={t.pages.notFound.title}
        subtitle={t.pages.notFound.subtitle}
        image={VISUALS.legal}
      />
      <div className="py-16 text-center bg-paper">
        <Link to="/" className="btn-primary inline-flex">{t.pages.notFound.back}</Link>
      </div>
    </>
  )
}
