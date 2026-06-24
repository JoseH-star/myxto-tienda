export const formatPrice = (amount, currency = 'COP') =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)

export const formatDate = (dateStr) =>
  new Intl.DateTimeFormat('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(dateStr))

export const formatDateShort = (dateStr) =>
  new Intl.DateTimeFormat('es-CO', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(dateStr))

export const discountPercent = (price, comparePrice) => {
  if (!comparePrice || comparePrice <= price) return null
  return Math.round(((comparePrice - price) / comparePrice) * 100)
}

export const truncate = (str, maxLen = 80) =>
  str?.length > maxLen ? str.slice(0, maxLen) + '…' : str

export const slugify = (str) =>
  str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

export const orderStatusLabel = (status) => {
  const labels = {
    pending: 'Pendiente',
    confirmed: 'Confirmado',
    processing: 'En preparación',
    shipped: 'Enviado',
    delivered: 'Entregado',
    cancelled: 'Cancelado',
    refunded: 'Reembolsado',
  }
  return labels[status] || status
}

export const orderStatusColor = (status) => {
  const colors = {
    pending: '#D69E2E',
    confirmed: '#3182CE',
    processing: '#805AD5',
    shipped: '#2B6CB0',
    delivered: '#38A169',
    cancelled: '#E53E3E',
    refunded: '#718096',
  }
  return colors[status] || '#718096'
}
