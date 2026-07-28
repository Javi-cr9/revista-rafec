import { motion } from 'framer-motion'
import { fadeUp, staggerViewport } from '@/utils/motion'

interface SectionHeadingProps {
  label?: string
  title: string
  subtitle?: string
  align?: 'left' | 'center'
  light?: boolean
}

export function SectionHeading({
  label,
  title,
  subtitle,
  align = 'left',
  light = false,
}: SectionHeadingProps) {
  const alignClass = align === 'center' ? 'text-center mx-auto' : ''

  return (
    <motion.div
      initial={fadeUp.initial}
      whileInView={fadeUp.animate}
      viewport={staggerViewport}
      transition={fadeUp.transition}
      className={`max-w-3xl mb-12 md:mb-16 ${alignClass}`}
    >
      {label && (
        <span className={`label-caps block mb-4 ${light ? 'text-gold' : 'text-accent'}`}>{label}</span>
      )}
      <h2
        className={`font-display text-4xl md:text-5xl lg:text-6xl font-semibold leading-[1.05] tracking-tight ${
          light ? 'text-cream' : 'text-ink'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-5 text-lg md:text-xl leading-relaxed font-ui font-light ${
            light ? 'text-paper/70' : 'text-ink-muted'
          } ${align === 'center' ? 'max-w-2xl mx-auto' : 'max-w-xl'}`}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  )
}
