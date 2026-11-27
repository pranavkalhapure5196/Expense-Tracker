export const INCOME_CATEGORIES = [
  'Salary', 'Freelance', 'Investment', 'Business', 'Gift', 'Other Income',
]

export const EXPENSE_CATEGORIES = [
  'Food', 'Transport', 'Shopping', 'Bills', 'Education', 'Health',
  'Entertainment', 'Travel', 'Housing', 'Personal Care', 'Other Expense',
]

export const ALL_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]

export const CATEGORY_ICONS = {
  Salary: '💼', Freelance: '💻', Investment: '📈', Business: '🏢', Gift: '🎁', 'Other Income': '💰',
  Food: '🍔', Transport: '🚗', Shopping: '🛍️', Bills: '📄', Education: '📚', Health: '🏥',
  Entertainment: '🎬', Travel: '✈️', Housing: '🏠', 'Personal Care': '💆', 'Other Expense': '💸',
}

export const CATEGORY_COLORS = {
  Salary: '#10b981', Freelance: '#06b6d4', Investment: '#8b5cf6', Business: '#f59e0b',
  Gift: '#ec4899', 'Other Income': '#6366f1',
  Food: '#ef4444', Transport: '#f97316', Shopping: '#a855f7', Bills: '#3b82f6',
  Education: '#14b8a6', Health: '#22c55e', Entertainment: '#e879f9', Travel: '#0ea5e9',
  Housing: '#d97706', 'Personal Care': '#fb7185', 'Other Expense': '#94a3b8',
}

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD']

export const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥', CAD: 'CA$', AUD: 'A$',
}
