import { useLanguage } from './LanguageContext'
import { getContent } from './content'

export function useContent() {
  const { locale } = useLanguage()
  return getContent(locale)
}
