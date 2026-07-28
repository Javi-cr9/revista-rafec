import type { ElementType } from 'react'
import { formatArticleTitle } from '@/utils/articleTitle'

interface ArticleTitleProps {
  title: string
  as?: ElementType
  className?: string
}

export function ArticleTitle({ title, as: Tag = 'h2', className = '' }: ArticleTitleProps) {
  return (
    <Tag className={`font-article-title ${className}`.trim()}>
      {formatArticleTitle(title)}
    </Tag>
  )
}
