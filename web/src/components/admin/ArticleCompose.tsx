import { useCallback, useEffect, useRef, useState, type DragEvent, type FormEvent } from 'react'
import {
  getArticleForEdit,
  loadArticleBodyForEdit,
  publishArticle,
  sectionOptions,
  type ArticleDraft,
} from '@/admin/articlesStore'
import { useAdmin } from '@/admin/AdminContext'
import { processImageFile } from '@/admin/imageUtils'
import { useLanguage } from '@/i18n/LanguageContext'

interface ArticleComposeProps {
  open: boolean
  editingSlug: string | null
  onClose: () => void
  onPublished: (slug: string) => void
}

export function ArticleCompose({ open, editingSlug, onClose, onPublished }: ArticleComposeProps) {
  const admin = useAdmin()
  const { locale } = useLanguage()
  const copy = admin.uiCopy(locale)
  const sections = sectionOptions()

  const [draft, setDraft] = useState<ArticleDraft>(() => getArticleForEdit(null).draft)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [bodyError, setBodyError] = useState(false)
  const [imageError, setImageError] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [loadingBody, setLoadingBody] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    const { draft: initial, editingId: id } = getArticleForEdit(editingSlug)
    setDraft(initial)
    setEditingId(id)
    setBodyError(false)
    setImageError(false)

    if (editingSlug && !initial.content) {
      setLoadingBody(true)
      loadArticleBodyForEdit(editingSlug).then((body) => {
        setDraft((prev) => ({ ...prev, content: body }))
        setLoadingBody(false)
      })
    }
  }, [open, editingSlug])

  const handleImage = useCallback(async (file: File) => {
    try {
      setImageError(false)
      const dataUrl = await processImageFile(file)
      setDraft((prev) => ({ ...prev, coverImage: dataUrl }))
    } catch {
      setImageError(true)
    }
  }, [])

  const onFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) void handleImage(file)
    event.target.value = ''
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragOver(false)
    const file = event.dataTransfer.files?.[0]
    if (file) void handleImage(file)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!draft.content.trim()) {
      setBodyError(true)
      return
    }
    const result = publishArticle(draft, editingSlug, editingId)
    onPublished(result.slug)
    onClose()
  }

  if (!open || !admin.isAuthenticated) return null

  const isEdit = Boolean(editingSlug)

  return (
    <div className="admin-compose" role="presentation" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="admin-compose__dialog"
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? copy.composeEdit : copy.composeNew}
      >
        <button type="button" className="admin-compose__close" onClick={onClose} aria-label={copy.cancel}>
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <header className="admin-compose__header">
          <h2>{isEdit ? copy.composeEdit : copy.composeNew}</h2>
        </header>

        <form className="admin-compose__form" onSubmit={submit}>
          <label className="admin-compose__field">
            <span>
              {copy.titleLabel} <em>{copy.requiredMark}</em>
            </span>
            <input
              type="text"
              value={draft.title}
              onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
              placeholder={copy.titlePlaceholder}
              required
            />
          </label>

          <label className="admin-compose__field">
            <span>{copy.excerptLabel}</span>
            <textarea
              value={draft.excerpt}
              onChange={(e) => setDraft((prev) => ({ ...prev, excerpt: e.target.value }))}
              placeholder={copy.excerptPlaceholder}
              rows={2}
            />
          </label>

          <label className="admin-compose__field">
            <span>
              {copy.authorLabel} <em>{copy.requiredMark}</em>
            </span>
            <input
              type="text"
              value={draft.authorName}
              onChange={(e) => setDraft((prev) => ({ ...prev, authorName: e.target.value }))}
              placeholder={copy.authorPlaceholder}
              required
            />
          </label>

          <label className="admin-compose__field">
            <span>{copy.sectionLabel}</span>
            <select
              value={draft.sectionSlug}
              onChange={(e) => setDraft((prev) => ({ ...prev, sectionSlug: e.target.value }))}
            >
              {sections.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>

          <div className="admin-compose__field">
            <span>{copy.imageLabel}</span>
            <p className="admin-compose__hint">{copy.imageHint}</p>

            {draft.coverImage ? (
              <div className="admin-compose__preview">
                <img src={draft.coverImage} alt={copy.imagePreviewAlt} />
                <button
                  type="button"
                  className="admin-compose__remove-image"
                  onClick={() => setDraft((prev) => ({ ...prev, coverImage: undefined }))}
                >
                  {copy.removeImage}
                </button>
              </div>
            ) : (
              <div
                className={`admin-compose__dropzone ${dragOver ? 'admin-compose__dropzone--active' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragOver(true)
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={onDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
              >
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
                <span>{copy.imageCta}</span>
                <span className="admin-compose__drop-hint">{copy.imageDrop}</span>
              </div>
            )}

            <input ref={fileInputRef} type="file" accept="image/*" className="sr-only" onChange={onFileChange} />
            {imageError && <p className="admin-compose__error">{copy.imageError}</p>}
          </div>

          <label className="admin-compose__field admin-compose__field--body">
            <span>
              {copy.bodyLabel} <em>{copy.requiredMark}</em>
            </span>
            {loadingBody ? (
              <div className="admin-compose__loading">
                <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <textarea
                value={draft.content}
                onChange={(e) => {
                  setBodyError(false)
                  setDraft((prev) => ({ ...prev, content: e.target.value }))
                }}
                placeholder={copy.bodyPlaceholder}
                rows={12}
                required
              />
            )}
            {bodyError && <p className="admin-compose__error">{copy.bodyRequired}</p>}
          </label>

          <div className="admin-compose__actions">
            <button type="button" className="btn-outline text-ink" onClick={onClose}>
              {copy.cancel}
            </button>
            <button type="submit" className="btn-primary">
              {isEdit ? copy.save : copy.publish}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
