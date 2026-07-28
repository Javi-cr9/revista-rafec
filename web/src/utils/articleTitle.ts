const SMALL_WORDS = new Set([
  'a', 'al', 'amb', 'com', 'd', 'de', 'del', 'des', 'el', 'els', 'en', 'i', 'l', 'la', 'les', 'o', 'per', 'un', 'una', 'uns', 'unes',
])

function isMostlyUppercase(title: string): boolean {
  const letters = title.replace(/[^a-zà-ÿA-ZÀ-ÿ]/g, '')
  if (letters.length < 4) return false
  const upper = letters.match(/[A-ZÀ-ÖØ-Þ]/g)?.length ?? 0
  return upper / letters.length >= 0.6
}

function titleCaseWord(word: string, capitalize: boolean): string {
  if (!capitalize) {
    const bare = word.toLocaleLowerCase('ca').replace(/^['’]/, '')
    if (SMALL_WORDS.has(bare)) return word.toLocaleLowerCase('ca')
  }
  const lower = word.toLocaleLowerCase('ca')
  return lower.charAt(0).toLocaleUpperCase('ca') + lower.slice(1)
}

function titleCaseSegment(segment: string, forceFirst = false): string {
  const words = segment.trim().split(/\s+/).filter(Boolean)
  return words
    .map((word, index) => titleCaseWord(word, forceFirst || index === 0))
    .join(' ')
}

/** Display-friendly article title: softens ALL CAPS WordPress imports. */
export function formatArticleTitle(title: string): string {
  const normalized = title.trim().replace(/\s+/g, ' ')
  if (!isMostlyUppercase(normalized)) return normalized

  return normalized
    .toLocaleLowerCase('ca')
    .split(/(\s*[:\-—]\s*)/)
    .map((part, index, parts) => {
      if (/^\s*[:\-—]\s*$/.test(part)) return part
      const afterBreak = index > 0 && /[:\-—]/.test(parts[index - 1] ?? '')
      return titleCaseSegment(part, afterBreak)
    })
    .join('')
}
