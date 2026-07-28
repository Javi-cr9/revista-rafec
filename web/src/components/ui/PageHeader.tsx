import { motion } from 'framer-motion'
import { VISUALS } from '@/data/site'

interface PageHeaderProps {
  title: string
  subtitle?: string
  accent?: string
  image?: string
  dark?: boolean
}

export function PageHeader({
  title,
  subtitle,
  accent,
  image,
  dark = false,
}: PageHeaderProps) {
  const bgImage = image ?? VISUALS.texture

  if (dark) {
    return (
      <div className="relative overflow-hidden grain">
        <img src={bgImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-ink/82" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          {accent && (
            <span
              className="inline-block w-10 h-0.5 mb-8 rounded-full"
              style={{ backgroundColor: accent }}
            />
          )}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-5xl md:text-6xl lg:text-7xl font-semibold text-cream leading-[1.05] max-w-4xl"
          >
            {title}
          </motion.h1>
          {subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.6 }}
              className="mt-6 text-lg md:text-xl font-ui font-light text-paper/70 max-w-2xl leading-relaxed"
            >
              {subtitle}
            </motion.p>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-cream border-b border-paper-dark/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        {accent && (
          <span
            className="inline-block w-10 h-0.5 mb-8 rounded-full"
            style={{ backgroundColor: accent }}
          />
        )}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="font-display text-5xl md:text-6xl font-semibold text-ink leading-[1.05] max-w-4xl"
        >
          {title}
        </motion.h1>
        {subtitle && (
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="mt-5 text-lg font-ui font-light text-ink-muted max-w-2xl leading-relaxed"
          >
            {subtitle}
          </motion.p>
        )}
      </div>
    </div>
  )
}
