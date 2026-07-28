import { useEffect, useState } from 'react'
import {
  getMergedArticles,
  subscribeArticlesAdmin,
  type ArticlesAdminState,
  getAdminState,
} from './articlesStore'
import type { Article } from '@/types'

export function useAdminArticles(): Omit<Article, 'content'>[] {
  const [articles, setArticles] = useState<Omit<Article, 'content'>[]>(() =>
    typeof window === 'undefined' ? [] : getMergedArticles(),
  )

  useEffect(() => {
    setArticles(getMergedArticles())
    return subscribeArticlesAdmin(() => setArticles(getMergedArticles()))
  }, [])

  return articles
}

export function useArticlesAdminState(): ArticlesAdminState {
  const [state, setState] = useState<ArticlesAdminState>(() => getAdminState())

  useEffect(() => {
    setState(getAdminState())
    return subscribeArticlesAdmin(() => setState(getAdminState()))
  }, [])

  return state
}
