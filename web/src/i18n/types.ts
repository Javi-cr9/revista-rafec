export type Locale = 'ca' | 'es' | 'en' | 'de'

export const LOCALES: { code: Locale; label: string }[] = [
  { code: 'ca', label: 'Català' },
  { code: 'es', label: 'Castellano' },
  { code: 'en', label: 'English' },
  { code: 'de', label: 'Deutsch' },
]

export const DEFAULT_LOCALE: Locale = 'ca'

export interface Translations {
  nav: {
    sections: string
    about: string
    latestIssue: string
    authors: string
    contact: string
    readIssue: string
    menu: string
  }
  footer: {
    tagline: string
    sections: string
    project: string
    contact: string
    rights: string
    legal: string
    privacy: string
    cookies: string
    developed: string
  }
  home: {
    heroLabel: string
    heroTagline: string
    readIssue: string
    discover: string
    scroll: string
    publications: string
    latestArticles: string
    latestArticlesSub: string
    allSections: string
    dontMiss: string
    tags: [string, string, string]
    readArticle: string
    explore: string
    ourSections: string
    ourSectionsSub: string
    editorialEssence: string
    rigorTitle: string
    rigorSub: string
    textureLabel: string
    textureTitle: string
    textureSub: string
    quote: string
    quoteAuthor: string
    latestIssueLabel: string
    latestIssueTitle: string
    latestIssueSub: string
    openPdf: string
    viewArticles: string
    ctaTitle: string
    ctaSub: string
    collaborate: string
  }
  pillars: { title: string; description: string }[]
  texturePoints: { title: string; text: string }[]
  sections: Record<string, string>
  pages: {
    about: { title: string; subtitle: string; team: string; committee: string; footer: string }
    contact: { title: string; subtitle: string; collab: string; style: string; networks: string }
    sections: { title: string; subtitle: string; comingSoon: string; articles: string; article: string }
    authors: { title: string; subtitle: string; articles: string; article: string; notFound: string; viewAll: string }
    issue: {
      title: string
      subtitle: string
      publication: string
      otherIssues: string
      comingSoon: string
      notFound: string
      back: string
      downloadPdf: string
      articlesOf: string
    }
    article: { notFound: string; back: string; moreArticles: string; loadError: string }
    articlesIndex: { title: string; subtitle: string }
    legal: { notice: string; privacy: string; cookies: string }
    notFound: { title: string; subtitle: string; back: string }
  }
  common: {
    readMore: string
    readArrow: string
    comingSoon: string
    openPdf: string
    viewAll: string
    harvardCitation: string
    authorsArticles: string
  }
}
