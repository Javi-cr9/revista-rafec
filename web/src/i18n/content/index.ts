import type { Locale } from '../types'
import type { ContentMeta } from './types'
import { contentCa } from './ca'
import { contentDe } from './de'
import { contentEn } from './en'
import { contentEs } from './es'

const byLocale: Record<Locale, ContentMeta> = {
  ca: contentCa,
  es: contentEs,
  en: contentEn,
  de: contentDe,
}

export function getContent(locale: Locale): ContentMeta {
  return byLocale[locale] ?? contentCa
}

export async function getLocalizedArticleHtml(
  slug: string,
  locale: Locale,
): Promise<string | null> {
  if (locale === 'ca') {
    try {
      const mod = await import(`../../content/articles/${slug}.json`)
      return (mod.default as { content: string }).content
    } catch {
      return null
    }
  }
  try {
    const mod = await import(`../../content/i18n/${locale}/articles/${slug}.json`)
    return (mod.default as { content: string }).content
  } catch {
    try {
      const mod = await import(`../../content/articles/${slug}.json`)
      return (mod.default as { content: string }).content
    } catch {
      return null
    }
  }
}
