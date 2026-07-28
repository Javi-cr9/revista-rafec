import { createElement, useEffect, useRef, useState, type ElementType, type KeyboardEvent } from 'react'
import { useAdmin } from '@/admin/AdminContext'
import { useLanguage } from '@/i18n/LanguageContext'
import { translations } from '@/i18n/translations'

interface EditableTextProps {
  path: string
  as?: ElementType
  className?: string
  children?: string
}

export function EditableText({ path, as: Tag = 'span', className = '', children }: EditableTextProps) {
  const admin = useAdmin()
  const { locale } = useLanguage()
  const ref = useRef<HTMLElement>(null)
  const [focused, setFocused] = useState(false)

  const bundle = translations[locale]
  const resolved =
    admin.resolveValue(locale, bundle, path) ||
    (typeof children === 'string' ? children : '')

  const editable = admin.isAuthenticated && admin.editMode

  useEffect(() => {
    if (!ref.current || focused) return
    ref.current.textContent = resolved
  }, [resolved, focused, editable])

  const onBlur = () => {
    setFocused(false)
    if (!admin.editMode || !ref.current) return
    const value = ref.current.textContent ?? ''
    admin.updateField(locale, path, value)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (!admin.editMode) return
    if (event.key === 'Enter') {
      event.preventDefault()
      ref.current?.blur()
    }
  }

  const classNames = [
    className,
    editable ? 'rafec-editable' : '',
    focused ? 'rafec-editable--focused' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return createElement(Tag, {
    ref,
    className: classNames,
    contentEditable: editable,
    suppressContentEditableWarning: true,
    spellCheck: editable,
    'data-rafec-editable-path': path,
    onFocus: () => editable && setFocused(true),
    onBlur,
    onKeyDown,
  })
}
