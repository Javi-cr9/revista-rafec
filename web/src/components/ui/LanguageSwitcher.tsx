import { useState, useRef, useEffect } from 'react'
import { LOCALES } from '@/i18n/types'
import { useLanguage, type Locale } from '@/i18n/LanguageContext'

export function LanguageSwitcher({ light = false }: { light?: boolean }) {
  const { locale, setLocale } = useLanguage()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const current = LOCALES.find((l) => l.code === locale)

  const btnClass = light
    ? 'text-cream/80 hover:text-cream border-cream/25 hover:border-cream/50'
    : 'text-ink/70 hover:text-ink border-paper-dark hover:border-ink/30'

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`font-ui text-xs font-medium tracking-wider uppercase px-3 py-2 rounded-full border transition-colors flex items-center gap-1.5 ${btnClass}`}
        aria-label="Idioma"
      >
        {current?.code.toUpperCase()}
        <svg className="w-3 h-3 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="absolute top-full right-0 mt-2 min-w-[140px] bg-cream border border-paper-dark/80 rounded-xl shadow-premium py-1.5 z-50 overflow-hidden">
          {LOCALES.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => {
                setLocale(l.code as Locale)
                setOpen(false)
              }}
              className={`w-full text-left px-4 py-2 font-ui text-sm transition-colors ${
                locale === l.code
                  ? 'text-accent bg-accent/5'
                  : 'text-ink/75 hover:bg-paper-warm hover:text-accent'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
