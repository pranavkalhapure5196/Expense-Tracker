import { format, parseISO, isValid } from 'date-fns'
import { CURRENCY_SYMBOLS } from './constants'

export const formatDate = (date, fmt = 'MMM dd, yyyy') => {
  if (!date) return ''
  const d = typeof date === 'string' ? parseISO(date) : date
  return isValid(d) ? format(d, fmt) : ''
}

export const formatCurrency = (amount, currency = 'USD') => {
  const symbol = CURRENCY_SYMBOLS[currency] || '$'
  return `${symbol}${Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export const formatMonthYear = (monthStr) => {
  if (!monthStr) return ''
  const [year, month] = monthStr.split('-')
  return format(new Date(year, month - 1), 'MMM yyyy')
}

export const getInitials = (name = '') =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
