import { useContent } from '@/i18n/useContent'

export function RafecLogo({
  variant = 'dark',
  className = '',
}: {
  variant?: 'light' | 'dark'
  className?: string
}) {
  const { brand } = useContent()
  const isLight = variant === 'light'

  return (
    <div className={`inline-flex flex-col ${className}`} role="img" aria-label="Ràfec">
      <span
        className={`font-ui font-medium uppercase leading-snug pt-0.5 md:pt-1 tracking-[0.28em] text-[0.5625rem] sm:text-[0.625rem] md:text-[0.6875rem] mb-2.5 md:mb-3 ${
          isLight ? 'text-gold' : 'text-accent'
        }`}
      >
        {brand.subtitle}
      </span>
      <div className="flex items-end gap-2">
        <span
          className={`font-display font-semibold leading-none tracking-tight text-[2.5rem] sm:text-[3rem] md:text-[3.25rem] lg:text-[3.5rem] ${
            isLight ? 'text-cream' : 'text-ink'
          }`}
        >
          Ràfec
        </span>
        <span className="flex items-center gap-1 pb-1.5 shrink-0" aria-hidden>
          <span className={`block w-2 h-2 rounded-full ${isLight ? 'bg-accent-light' : 'bg-accent'}`} />
          <span className={`block w-px h-3 ${isLight ? 'bg-accent-light' : 'bg-accent'}`} />
        </span>
      </div>
      <span
        className={`block h-0.5 w-full mt-2 rounded-full opacity-85 ${isLight ? 'bg-accent-light' : 'bg-accent'}`}
        aria-hidden
      />
    </div>
  )
}
