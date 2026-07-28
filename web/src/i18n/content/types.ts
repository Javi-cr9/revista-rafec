export interface ContentMeta {
  brand: { subtitle: string }
  articles: Record<string, { title: string; excerpt: string }>
  authors: Record<string, { description: string }>
  editorial: Record<string, { bio: string }>
  issues: Record<string, string>
  tags: Record<string, string>
  about: { p1: string; p2: string; p3: string }
  contact: {
    collabIntro: string
    collabProcess: string
    collabReview: string
    collabReturn: string
    styleLength: string
    styleHarvard: string
    styleSources: string
    socialIntro: string
    instagram: string
    x: string
  }
  legal: {
    notice: string[]
    privacy: string[]
    cookies: string[]
  }
  sections: { underConstruction: string; intro: Record<string, string[]> }
}
