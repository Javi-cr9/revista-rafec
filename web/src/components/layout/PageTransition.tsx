import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { pageTransition } from '@/utils/motion'

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={pageTransition.initial}
      animate={pageTransition.animate}
      exit={pageTransition.exit}
      transition={pageTransition.transition}
    >
      {children}
    </motion.div>
  )
}
