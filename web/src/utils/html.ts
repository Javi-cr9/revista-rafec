/** Normalitza URLs http → https dins HTML migrat de WordPress */
export function sanitizeArticleHtml(html: string): string {
  return html
    .replace(/\shttp:\/\//gi, ' https://')
    .replace(/src="http:\/\//gi, 'src="https://')
    .replace(/href="http:\/\//gi, 'href="https://')
}
