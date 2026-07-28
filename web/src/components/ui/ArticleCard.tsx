import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { Article } from '@/types'
import { formatDate } from '@/data/site'
import { useLanguage } from '@/i18n/LanguageContext'
import { SectionTag } from './SectionTag'
import { ArticleTitle } from './ArticleTitle'
import { imageHoverClass, revealTransition, staggerViewport } from '@/utils/motion'

interface ArticleCardProps {
  article: Omit<Article, 'content'> & { content?: string }
  variant?: 'default' | 'compact' | 'featured' | 'horizontal'
  index?: number
}

export function ArticleCard({ article, variant = 'default', index = 0 }: ArticleCardProps) {
  const { t, locale } = useLanguage()
  const primaryCategory = article.categories[0]
  const transition = revealTransition(index)

  if (variant === 'featured') {
    return (
      <motion.article
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={staggerViewport}
        transition={transition}
        className="group h-full"
      >
        <Link to={`/articles/${article.slug}`} className="block h-full premium-card rounded-2xl overflow-hidden">
          {article.coverImage && (
            <div className="relative aspect-[16/10] overflow-hidden">
              <img src={article.coverImage} alt={article.title} className={`h-full w-full object-cover ${imageHoverClass}`} loading="lazy" decoding="async" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                <div className="mb-3 flex flex-wrap gap-2">
                  {article.categories.slice(0, 2).map((cat) => (
                    <SectionTag key={cat.slug} slug={cat.slug} name={cat.name} light />
                  ))}
                </div>
                <time className="font-ui text-xs tracking-wider text-cream/70 mb-2 block">
                  {formatDate(article.date, locale)}
                </time>
                <ArticleTitle title={article.title} as="h2" className="text-2xl md:text-3xl lg:text-4xl text-cream leading-tight line-clamp-3" />
              </div>
            </div>
          )}
          <div className="p-6 md:p-8">
            <p className="font-ui text-sm font-light text-ink-muted leading-relaxed line-clamp-3 mb-4">
              {article.excerpt}
            </p>
            <div className="flex items-center justify-between">
              <span className="font-ui text-xs tracking-wide text-ink-muted">{article.author.name}</span>
              <span className="font-ui text-xs uppercase tracking-[0.14em] text-accent group-hover:translate-x-1 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
                {t.common.readArrow}
              </span>
            </div>
          </div>
        </Link>
      </motion.article>
    )
  }

  if (variant === 'horizontal') {
    return (
      <motion.article
        initial={{ opacity: 0, x: 16 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={staggerViewport}
        transition={transition}
        className="group flex-1"
      >
        <Link to={`/articles/${article.slug}`} className="flex gap-5 premium-card rounded-2xl p-4 h-full items-center">
          {article.coverImage && (
            <img src={article.coverImage} alt={article.title} className="w-28 h-28 md:w-32 md:h-32 object-cover rounded-xl shrink-0" loading="lazy" decoding="async" />
          )}
          <div className="min-w-0 py-1">
            {primaryCategory && <SectionTag slug={primaryCategory.slug} name={primaryCategory.name} />}
            <ArticleTitle title={article.title} as="h3" className="text-lg leading-snug mt-2 group-hover:text-accent transition-colors duration-300 line-clamp-2" />
            <time className="font-ui text-xs text-ink-muted mt-2 block">{formatDate(article.date, locale)}</time>
          </div>
        </Link>
      </motion.article>
    )
  }

  if (variant === 'compact') {
    return (
      <motion.article
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={staggerViewport}
        transition={transition}
      >
        <Link
          to={`/articles/${article.slug}`}
          className="group flex gap-4 py-4 border-b border-paper-dark hover:bg-paper-warm/50 px-3 -mx-3 rounded-xl transition-colors duration-300"
        >
          {article.coverImage && (
            <img src={article.coverImage} alt={article.title} className="w-20 h-20 object-cover rounded-xl shrink-0" loading="lazy" decoding="async" />
          )}
          <div className="min-w-0">
            <time className="font-ui text-xs text-ink-muted">{formatDate(article.date, locale)}</time>
            <ArticleTitle title={article.title} as="h3" className="text-base leading-snug mt-1 group-hover:text-accent transition-colors duration-300 line-clamp-2" />
          </div>
        </Link>
      </motion.article>
    )
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={staggerViewport}
      transition={transition}
      className="group"
    >
      <Link to={`/articles/${article.slug}`} className="block">
        {article.coverImage && (
          <div className="overflow-hidden rounded-2xl mb-5 aspect-[4/3] bg-paper-dark shadow-soft">
            <img src={article.coverImage} alt={article.title} className={`h-full w-full object-cover ${imageHoverClass}`} loading="lazy" decoding="async" />
          </div>
        )}
        <div className="space-y-2.5">
          {primaryCategory && <SectionTag slug={primaryCategory.slug} name={primaryCategory.name} />}
          <time className="font-ui text-xs text-ink-muted block">{formatDate(article.date, locale)}</time>
          <ArticleTitle title={article.title} as="h3" className="text-xl md:text-2xl leading-snug group-hover:text-accent transition-colors duration-300 line-clamp-3" />
          <p className="font-ui text-sm font-light text-ink-muted leading-relaxed line-clamp-2">{article.excerpt}</p>
          <span className="font-ui text-xs tracking-wide text-ink-muted">{article.author.name}</span>
        </div>
      </Link>
    </motion.article>
  )
}
