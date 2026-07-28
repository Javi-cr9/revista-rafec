import { useMemo } from 'react'
import { useAdmin } from '@/admin/AdminContext'
import { useLanguage } from '@/i18n/LanguageContext'
import type { Translations } from '@/i18n/types'

/** Traducciones con overrides de l'admin aplicats (patró Balmes). */
export function useEditableTranslations() {
  const { locale, setLocale, t: baseT } = useLanguage()
  const admin = useAdmin()
  const { overrides } = admin

  const t = useMemo(
    () => admin.applyOverrides(locale, baseT) as Translations,
    [admin, locale, baseT, overrides],
  )

  return { locale, setLocale, t, baseT }
}
