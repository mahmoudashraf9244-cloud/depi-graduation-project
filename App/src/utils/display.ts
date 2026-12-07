export function orderReference(id: string) {
  return `#${id
    .replace(/[^a-z0-9]/gi, '')
    .slice(-8)
    .toUpperCase()}`
}

export function formatPriceNumber(value: number, language: 'en' | 'ar' = 'en') {
  return new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-EG', {
    maximumFractionDigits: 2,
  }).format(value)
}
