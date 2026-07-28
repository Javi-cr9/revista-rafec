export const SITE_URL = 'https://revistarafec.com'

export const DEFAULT_OG_IMAGE = `${SITE_URL}/assets/visuals/hero-editorial.jpg`

export const SITE_NAME = 'Ràfec'

export function absoluteUrl(path: string): string {
  if (path.startsWith('http')) return path
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

export function truncateDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return clean.slice(0, max - 1).trimEnd() + '…'
}

export function pageTitle(title: string, suffix = SITE_NAME): string {
  if (!title || title === suffix) return `${suffix} — Revista d'història social i cultural`
  return `${title} | ${suffix}`
}
