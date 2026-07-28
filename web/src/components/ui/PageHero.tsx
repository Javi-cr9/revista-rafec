import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { heroTransition } from '@/utils/motion'

interface PageHeroProps {
  label?: string
  title: ReactNode
  subtitle?: ReactNode
  image: string
  accent?: string
  size?: 'full' | 'large' | 'medium'
  titleClassName?: string
  imageAlt?: string
}

export function PageHero({
  label,
  title,
  subtitle,
  image,
  accent,
  size = 'full',
  titleClassName = 'font-display',
  imageAlt,
}: PageHeroProps) {
  const heightClass =
    size === 'full'
      ? 'min-h-[100svh]'
      : size === 'large'
        ? 'min-h-[72vh] md:min-h-[78vh]'
        : 'min-h-[55vh] md:min-h-[60vh]'

  return (
    <section className={`relative ${heightClass} flex items-end overflow-hidden grain`}>
      <motion.img
        initial={{ scale: 1.04 }}
        animate={{ scale: 1.02 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        src={image}
        alt={imageAlt ?? (typeof title === 'string' ? title : label ?? '')}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 hero-overlay" />
      {accent && (
        <div
          className="absolute inset-0 opacity-25 mix-blend-multiply"
          style={{ background: `linear-gradient(145deg, ${accent}99 0%, transparent 55%)` }}
        />
      )}
      <div className="hero-content">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={heroTransition}
          className="flex flex-col gap-5 md:gap-6 max-w-4xl"
        >
          {label && <span className="label-caps text-gold shrink-0">{label}</span>}
          {accent && (
            <span
              className="inline-block w-12 h-0.5 -mt-2 rounded-full shrink-0"
              style={{ backgroundColor: accent }}
            />
          )}
          <h1
            className={`${titleClassName} text-[clamp(2.25rem,6.5vw,4.75rem)] leading-[1.15] text-cream ${
              titleClassName.includes('font-article') ? 'font-medium' : 'font-semibold tracking-tight'
            }`}
          >
            {title}
          </h1>
          {subtitle && (
            <p className="text-base md:text-lg lg:text-xl font-ui font-light text-paper/80 max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          )}
        </motion.div>
      </div>
    </section>
  )
}
