import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAdmin } from '@/admin/AdminContext'
import { removeArticle } from '@/admin/articlesStore'
import { useEditableTranslations } from '@/admin/useEditableTranslations'
import { useLocalizedArticles } from '@/hooks/useLocalizedArticle'
import { ArticleCompose } from '@/components/admin/ArticleCompose'
import { EditableText } from '@/components/admin/EditableText'
import { PageHero } from '@/components/ui/PageHero'
import { ArticleCard } from '@/components/ui/ArticleCard'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { SeoHead } from '@/seo/SeoHead'
import { collectionPageSchema, organizationSchema } from '@/seo/schema'
import { pageTitle, truncateDescription } from '@/seo/config'
import { VISUALS } from '@/data/site'

export function ArticlesIndexPage() {
  const admin = useAdmin()
  const { locale, t } = useEditableTranslations()
  const copy = admin.uiCopy(locale)
  const articles = useLocalizedArticles()
  const title = t.pages.articlesIndex.title
  const subtitle = t.pages.articlesIndex.subtitle

  const [composeOpen, setComposeOpen] = useState(false)
  const [editingSlug, setEditingSlug] = useState<string | null>(null)
  const [pendingCompose, setPendingCompose] = useState(false)

  useEffect(() => {
    if (pendingCompose && admin.isAuthenticated) {
      setComposeOpen(true)
      setPendingCompose(false)
    }
  }, [pendingCompose, admin.isAuthenticated])

  const openCompose = (slug: string | null = null) => {
    if (!admin.isAuthenticated) {
      setPendingCompose(true)
      admin.openLogin()
      return
    }
    setEditingSlug(slug)
    setComposeOpen(true)
  }

  const handleDelete = (slug: string) => {
    if (!admin.isAuthenticated) return
    if (window.confirm(copy.deleteConfirm)) {
      removeArticle(slug)
    }
  }

  return (
    <>
      <SeoHead
        title={pageTitle(title)}
        description={truncateDescription(subtitle)}
        path="/articles"
        image={VISUALS.hero}
        jsonLd={[
          organizationSchema(),
          collectionPageSchema(title, '/articles', subtitle),
        ]}
      />
      <PageHero
        label={t.home.publications}
        title={<EditableText path="pages.articlesIndex.title" as="span">{title}</EditableText>}
        subtitle={<EditableText path="pages.articlesIndex.subtitle" as="span">{subtitle}</EditableText>}
        image={VISUALS.hero}
      />

      {admin.isAuthenticated && (
        <div className="articles-admin-cta">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex justify-center md:justify-end">
            <button type="button" className="articles-admin-cta__btn" onClick={() => openCompose()}>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              {copy.publishButton}
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 md:py-28 bg-paper">
        <SectionHeading
          label={t.home.publications}
          title={t.home.latestArticles}
          subtitle={`${articles.length} ${t.pages.sections.articles}`}
        />

        {articles.length === 0 ? (
          <div className="articles-admin-empty">
            <svg className="w-10 h-10 text-ink-muted/50" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 18V7.125C4.5 6.504 5.004 6 5.625 6H9v-.75A2.25 2.25 0 0111.25 3h1.5A2.25 2.25 0 0115 7.5z" />
            </svg>
            <h2>{copy.emptyTitle}</h2>
            <p>{copy.emptyLead}</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            {articles.map((article, i) => (
              <div key={article.slug} className="articles-admin-card-wrap">
                <ArticleCard article={article} index={i} />
                {admin.isAuthenticated && (
                  <div className="articles-admin-card-wrap__actions">
                    <button type="button" onClick={() => openCompose(article.slug)}>
                      {copy.editButton}
                    </button>
                    <button type="button" className="articles-admin-card-wrap__delete" onClick={() => handleDelete(article.slug)}>
                      {copy.deleteButton}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="mt-14 text-center">
          <Link to="/seccions" className="btn-outline text-ink">{t.home.allSections}</Link>
        </div>
      </div>

      <ArticleCompose
        open={composeOpen}
        editingSlug={editingSlug}
        onClose={() => {
          setComposeOpen(false)
          setPendingCompose(false)
        }}
        onPublished={() => {
          setComposeOpen(false)
          setPendingCompose(false)
        }}
      />
    </>
  )
}
