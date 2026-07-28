import { Link, NavLink, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { NAV_SECTIONS } from '@/data/site'
import { useLanguage, useSectionLabel } from '@/i18n/LanguageContext'
import { RafecLogo } from '@/components/brand/RafecLogo'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { SocialLinks } from '@/components/ui/SocialLinks'
import { AdminAccountButton } from '@/components/admin/AdminAccountButton'

export function Header() {
  const { t } = useLanguage()
  const [menuOpen, setMenuOpen] = useState(false)
  const [sectionsOpen, setSectionsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const location = useLocation()

  useEffect(() => {
    setMenuOpen(false)
    setSectionsOpen(false)
  }, [location.pathname])

  const transparent = !scrolled && !menuOpen
  const navClass = transparent
    ? 'text-cream/90 hover:text-cream'
    : 'text-ink/80 hover:text-accent'
  const activeClass = transparent ? 'text-cream' : 'text-accent'

  const navItems = [
    { to: '/sobre-el-projecte', label: t.nav.about },
    { to: '/darrer-numero', label: t.nav.latestIssue },
    { to: '/autors', label: t.nav.authors },
    { to: '/contacte', label: t.nav.contact },
  ]

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-[background-color,border-color,box-shadow] duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        transparent
          ? 'bg-transparent border-b border-transparent'
          : 'glass-nav border-b border-paper-dark/60 shadow-soft'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-[5rem] md:h-[5.5rem] items-center justify-between gap-4">
          <Link to="/" className="flex items-center shrink-0 group self-end pb-2 md:pb-2.5">
            <RafecLogo
              variant={transparent ? 'light' : 'dark'}
              className="w-auto max-w-[200px] md:max-w-[220px] pt-1 md:pt-1.5 transition-all duration-500 group-hover:opacity-90"
            />
          </Link>

          <nav className="hidden xl:flex items-center gap-0.5 flex-1 justify-center">
            <SectionsDropdown
              open={sectionsOpen}
              setOpen={setSectionsOpen}
              transparent={transparent}
              navClass={navClass}
            />
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `font-ui text-sm font-medium tracking-wide px-3.5 py-2 rounded-full transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] whitespace-nowrap ${
                    isActive ? activeClass : navClass
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <SocialLinks light={transparent} />
            <div className="w-px h-5 bg-current opacity-15 mx-0.5" style={{ color: transparent ? '#fffdf9' : '#14100d' }} />
            <AdminAccountButton light={transparent} />
            <LanguageSwitcher light={transparent} />
            <Link
              to="/darrer-numero"
              className={`font-ui text-xs font-medium tracking-[0.12em] uppercase px-5 py-2.5 rounded-full transition-all whitespace-nowrap ${
                transparent
                  ? 'bg-cream text-ink hover:bg-paper'
                  : 'bg-accent text-cream hover:bg-accent-hover shadow-soft'
              }`}
            >
              {t.nav.readIssue}
            </Link>
          </div>

          <div className="flex lg:hidden items-center gap-2">
            <AdminAccountButton light={transparent} />
            <LanguageSwitcher light={transparent} />
            <button
              type="button"
              className={`p-2.5 rounded-full transition-colors ${
                transparent ? 'text-cream' : 'text-ink'
              }`}
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={t.nav.menu}
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            className={`lg:hidden border-t py-6 space-y-1 ${
              transparent ? 'border-cream/20' : 'border-paper-dark'
            }`}
          >
            <p className={`px-2 py-2 label-caps ${transparent ? 'text-cream/50' : 'text-ink-muted'}`}>
              {t.nav.sections}
            </p>
            {NAV_SECTIONS.map((s) => (
              <SectionNavLink key={s.slug} slug={s.slug} transparent={transparent} />
            ))}
            <hr className={`my-4 ${transparent ? 'border-cream/15' : 'border-paper-dark'}`} />
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`block px-2 py-2.5 font-ui text-sm ${
                  transparent ? 'text-cream/90' : 'text-ink/80'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/darrer-numero"
              className={`mx-2 mt-4 block text-center font-ui text-xs font-medium tracking-[0.12em] uppercase px-5 py-3 rounded-full transition-all ${
                transparent
                  ? 'bg-cream text-ink hover:bg-paper'
                  : 'bg-accent text-cream hover:bg-accent-hover'
              }`}
            >
              {t.nav.readIssue}
            </Link>
            <div className="px-2 pt-4 flex gap-4">
              <SocialLinks light={transparent} />
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}

function SectionNavLink({ slug, transparent }: { slug: string; transparent: boolean }) {
  const label = useSectionLabel(slug)
  return (
    <Link
      to={`/seccions/${slug}`}
      className={`block px-2 py-2.5 font-ui text-sm ${
        transparent ? 'text-cream/90' : 'text-ink/80'
      }`}
    >
      {label}
    </Link>
  )
}

function SectionsDropdown({
  open,
  setOpen,
  navClass,
}: {
  open: boolean
  setOpen: (v: boolean) => void
  transparent: boolean
  navClass: string
}) {
  const { t } = useLanguage()

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className={`font-ui text-sm font-medium tracking-wide px-3.5 py-2 rounded-full transition-colors flex items-center gap-1.5 ${navClass}`}
      >
        {t.nav.sections}
        <svg className="w-3.5 h-3.5 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-2 w-80 bg-cream border border-paper-dark/80 rounded-2xl shadow-premium py-3 z-50 overflow-hidden">
          {NAV_SECTIONS.map((s) => (
            <SectionDropdownLink key={s.slug} slug={s.slug} onClick={() => setOpen(false)} />
          ))}
        </div>
      )}
    </div>
  )
}

function SectionDropdownLink({ slug, onClick }: { slug: string; onClick: () => void }) {
  const label = useSectionLabel(slug)
  return (
    <Link
      to={`/seccions/${slug}`}
      className="block px-5 py-2.5 font-ui text-sm text-ink/80 hover:bg-paper-warm hover:text-accent transition-colors"
      onClick={onClick}
    >
      {label}
    </Link>
  )
}
