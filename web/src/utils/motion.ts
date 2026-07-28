/** Shared motion presets — smooth, noticeable, not dizzying */
export const EASE = [0.25, 0.1, 0.25, 1] as const
export const EASE_OUT = [0.22, 1, 0.36, 1] as const
export const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const

const REDUCED =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const fadeUp = {
  initial: REDUCED ? false : { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, ease: EASE_OUT },
}

export const fadeIn = {
  initial: REDUCED ? false : { opacity: 0 },
  animate: { opacity: 1 },
  transition: { duration: 0.45, ease: EASE },
}

export const pageTransition = {
  initial: REDUCED ? false : { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: REDUCED ? { opacity: 0 } : { opacity: 0, y: -6 },
  transition: { duration: 0.38, ease: EASE_OUT },
}

export const staggerViewport = {
  once: true as const,
  margin: '-48px' as const,
  amount: 0.15 as const,
}

export const revealTransition = (index = 0) => ({
  duration: 0.48,
  delay: Math.min(index * 0.05, 0.3),
  ease: EASE_OUT,
})

export const heroTransition = {
  duration: 0.75,
  ease: EASE_OUT,
}

export const imageHoverClass = 'transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]'
