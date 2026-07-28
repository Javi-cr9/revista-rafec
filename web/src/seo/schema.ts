import { SITE, siteData } from '@/data/site'
import { absoluteUrl } from './config'

export function organizationSchema() {
  const sameAs = [SITE.social.instagram, SITE.social.x].filter(Boolean) as string[]
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE.name,
    url: absoluteUrl('/'),
    logo: absoluteUrl('/assets/brand/rafec-logo.svg'),
    description: SITE.tagline,
    email: SITE.email,
    ...(sameAs.length > 0 ? { sameAs } : {}),
  }
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: absoluteUrl('/'),
    description: SITE.tagline,
    publisher: { '@type': 'Organization', name: SITE.name },
    inLanguage: 'ca',
  }
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

export function articleSchema(opts: {
  title: string
  description: string
  slug: string
  datePublished: string
  dateModified?: string
  authorName: string
  authorSlug: string
  image?: string | null
  sectionName?: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: opts.title,
    description: opts.description,
    url: absoluteUrl(`/articles/${opts.slug}`),
    datePublished: opts.datePublished,
    dateModified: opts.dateModified ?? opts.datePublished,
    inLanguage: 'ca',
    author: {
      '@type': 'Person',
      name: opts.authorName,
      url: absoluteUrl(`/autors/${opts.authorSlug}`),
    },
    publisher: {
      '@type': 'Organization',
      name: SITE.name,
      logo: { '@type': 'ImageObject', url: absoluteUrl('/assets/brand/rafec-logo.svg') },
    },
    ...(opts.image ? { image: absoluteUrl(opts.image) } : {}),
    ...(opts.sectionName
      ? { articleSection: opts.sectionName, keywords: opts.sectionName }
      : {}),
    isPartOf: {
      '@type': 'PublicationIssue',
      name: 'Número 1',
      url: absoluteUrl('/numero/numero-01'),
    },
  }
}

export function personSchema(name: string, slug: string, description?: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name,
    url: absoluteUrl(`/autors/${slug}`),
    ...(description ? { description } : {}),
    worksFor: { '@type': 'Organization', name: SITE.name },
  }
}

export function collectionPageSchema(name: string, path: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    url: absoluteUrl(path),
    description,
    isPartOf: { '@type': 'WebSite', name: SITE.name, url: absoluteUrl('/') },
  }
}

/** All publisher articles for sitelinks / discovery */
export function getArticleSlugs(): string[] {
  return siteData.articles.map((a) => a.slug)
}
