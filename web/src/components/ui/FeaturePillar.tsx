import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { revealTransition, staggerViewport } from '@/utils/motion'

interface FeaturePillarProps {
  icon: ReactNode
  title: string
  description: string
  index?: number
}

export function FeaturePillar({ icon, title, description, index = 0 }: FeaturePillarProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={staggerViewport}
      transition={revealTransition(index)}
      className="group text-center px-4"
    >
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-full border border-gold/30 text-gold mb-6 group-hover:border-gold group-hover:bg-gold/10 transition-all duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)]">
        {icon}
      </div>
      <h3 className="font-display text-xl md:text-2xl font-semibold text-cream mb-3">{title}</h3>
      <p className="font-ui text-sm font-light text-paper/60 leading-relaxed max-w-xs mx-auto">{description}</p>
    </motion.div>
  )
}
