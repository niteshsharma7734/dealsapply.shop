export function formatPrice(amount, currency = 'INR') {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return '₹0'
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(Number(amount))
}

export function formatShortDate(dateValue) {
  if (!dateValue) return ''
  return new Date(dateValue).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function looksLikeUrl(input) {
  const trimmed = (input || '').trim()
  return /^https?:\/\/.+/i.test(trimmed)
}
