export interface Category {
  id: number
  name: string
  slug: string
}

export interface Tag {
  id: number
  name: string
  slug: string
}

export interface Author {
  id?: number
  name: string
  slug: string
  description?: string
  avatar?: string | null
  link?: string
  articleCount?: number
}

export interface Article {
  id: number
  slug: string
  authorSlug: string
  title: string
  excerpt: string
  content?: string
  date: string
  modified: string
  coverImage: string | null
  author: Author
  categories: Category[]
  tags: Tag[]
  link: string
}

export interface Section {
  id: number
  name: string
  slug: string
  count: number
  link: string
}

export interface EditorialMember {
  name: string
  bio: string
  photo?: string | null
}

export interface Issue {
  id: number
  name: string
  slug: string
  pdfUrl: string | null
  articleSlugs: string[]
}

export interface StaticPage {
  id: number
  slug: string
  title: string
  excerpt: string
  link: string
}

export interface SiteConfig {
  name: string
  tagline: string
  email: string
  pdfUrl: string
  logoWordmark: string
  logoIcon: string
  social: {
    instagram: string | null
    x: string | null
    harvardStyle: string | null
  }
}

export interface SiteData {
  extractedAt: string
  site: SiteConfig
  articles: Article[]
  pages: StaticPage[]
  authors: Author[]
  editorialCommittee: EditorialMember[]
  sections: Section[]
  tags: Tag[]
  issues: Issue[]
}
