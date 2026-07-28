import { Link } from 'react-router-dom'
import { SITE, NAV_SECTIONS } from '@/data/site'
import { useLanguage, useSectionLabel } from '@/i18n/LanguageContext'
import { RafecLogo } from '@/components/brand/RafecLogo'

export function Footer() {
  const { t } = useLanguage()

  return (
    <footer className="section-dark relative overflow-hidden">
      <div className="absolute inset-0 grain pointer-events-none" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-16">
          <div className="lg:col-span-1">
            <RafecLogo variant="light" className="h-12 w-auto mb-6 opacity-90" />
            <p className="font-ui text-sm font-light text-paper/55 leading-relaxed max-w-xs">
              {t.footer.tagline}
            </p>
          </div>

          <div>
            <h3 className="label-caps text-gold mb-5">{t.footer.sections}</h3>
            <ul className="space-y-2.5">
              {NAV_SECTIONS.map((s) => (
                <FooterSectionLink key={s.slug} slug={s.slug} />
              ))}
            </ul>
          </div>

          <div>
            <h3 className="label-caps text-gold mb-5">{t.footer.project}</h3>
            <ul className="space-y-2.5">
              {[
                { to: '/sobre-el-projecte', label: t.nav.about },
                { to: '/darrer-numero', label: t.nav.latestIssue },
                { to: '/autors', label: t.nav.authors },
                { to: '/contacte', label: t.nav.contact },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="font-ui text-sm font-light text-paper/60 hover:text-cream transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="label-caps text-gold mb-5">{t.footer.contact}</h3>
            <a
              href={`mailto:${SITE.email}`}
              className="font-ui text-sm text-paper/70 hover:text-cream transition-colors block mb-4"
            >
              {SITE.email}
            </a>
            {(SITE.social.instagram || SITE.social.x) && (
              <div className="flex gap-4">
                {SITE.social.instagram && (
                  <a href={SITE.social.instagram} target="_blank" rel="noopener noreferrer" className="font-ui text-sm text-paper/50 hover:text-cream transition-colors">
                    Instagram
                  </a>
                )}
                {SITE.social.x && (
                  <a href={SITE.social.x} target="_blank" rel="noopener noreferrer" className="font-ui text-sm text-paper/50 hover:text-cream transition-colors">
                    X
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="pt-8 border-t border-paper/10 flex flex-col sm:flex-row justify-between gap-4">
          <p className="font-ui text-xs text-paper/40">
            © {new Date().getFullYear()} {SITE.name} · {t.footer.rights}
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 font-ui text-xs text-paper/40">
            <Link to="/avis-legal" className="hover:text-paper/70 transition-colors">{t.footer.legal}</Link>
            <Link to="/privacitat" className="hover:text-paper/70 transition-colors">{t.footer.privacy}</Link>
            <Link to="/galetes" className="hover:text-paper/70 transition-colors">{t.footer.cookies}</Link>
            <span>{t.footer.developed}</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

function FooterSectionLink({ slug }: { slug: string }) {
  const label = useSectionLabel(slug)
  return (
    <li>
      <Link to={`/seccions/${slug}`} className="font-ui text-sm font-light text-paper/60 hover:text-cream transition-colors">
        {label}
      </Link>
    </li>
  )
}
