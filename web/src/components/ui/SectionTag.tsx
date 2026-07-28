import { Link } from 'react-router-dom'
import { getSectionColor } from '@/data/site'
import { useLanguage } from '@/i18n/LanguageContext'

interface SectionTagProps {
  slug: string
  name: string
  size?: 'sm' | 'md'
  light?: boolean
}

export function SectionTag({ slug, name, size = 'sm', light = false }: SectionTagProps) {
  const { t } = useLanguage()
  const color = getSectionColor(slug)
  const displayName = t.sections[slug] ?? name
  const sizeClass = size === 'sm' ? 'text-[0.65rem] px-3 py-1' : 'text-xs px-3.5 py-1.5'

  if (light) {
    return (
      <span
        className={`inline-block font-ui uppercase tracking-[0.14em] font-medium rounded-full ${sizeClass}`}
        style={{
          color: 'var(--color-cream)',
          backgroundColor: 'rgb(255 253 249 / 0.15)',
          border: '1px solid rgb(255 253 249 / 0.25)',
        }}
      >
        {displayName}
      </span>
    )
  }

  return (
    <Link
      to={`/seccions/${slug}`}
      className={`inline-block font-ui uppercase tracking-[0.12em] font-medium rounded-full transition-opacity hover:opacity-80 ${sizeClass}`}
      style={{
        color,
        backgroundColor: `${color}12`,
        border: `1px solid ${color}30`,
      }}
    >
      {displayName}
    </Link>
  )
}
