import { useState, useEffect, useCallback } from 'react'
import { HiPlus, HiOutlineTrash } from 'react-icons/hi'
import { budgetAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { EXPENSE_CATEGORIES, CATEGORY_ICONS } from '../utils/constants'
import { formatCurrency } from '../utils/formatters'
import ConfirmModal from '../components/ui/ConfirmModal'
import EmptyState from '../components/ui/EmptyState'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export default function Budget() {
  const { user } = useAuth()
  const currency = user?.currency || 'USD'
  const now = new Date()

  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [budgets, setBudgets] = useState([])
  const [loading, setLoading] = useState(true)

  const [form, setForm] = useState({ category: '', amount: '' })
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchBudgets = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await budgetAPI.getAll({ month, year })
      setBudgets(data.budgets || [])
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load budgets')
    } finally {
      setLoading(false)
    }
  }, [month, year])

  useEffect(() => {
    fetchBudgets()
  }, [fetchBudgets])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.category || !form.amount) {
      toast.error('Please select a category and enter an amount')
      return
    }
    setSaving(true)
    try {
      await budgetAPI.set({ category: form.category, amount: Number(form.amount), month, year })
      toast.success('Budget saved!')
      setForm({ category: '', amount: '' })
      fetchBudgets()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save budget')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await budgetAPI.delete(deleteTarget._id)
      toast.success('Budget deleted')
      setDeleteTarget(null)
      fetchBudgets()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete budget')
    } finally {
      setDeleting(false)
    }
  }

  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0)
  const totalSpent = budgets.reduce((sum, b) => sum + (b.spent || 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Monthly Budget</h1>
          <p className="text-sm text-gray-500">
            Total Budget: {formatCurrency(totalBudget, currency)} · Spent: {formatCurrency(totalSpent, currency)}
          </p>
        </div>
        <div className="flex gap-2">
          <select
            className="input-field w-auto"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {MONTHS.map((m, idx) => (
              <option key={m} value={idx + 1}>{m}</option>
            ))}
          </select>
          <select
            className="input-field w-auto"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {[now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Add / Update Budget Form */}
      <form onSubmit={handleSubmit} className="card">
        <h3 className="text-base font-bold text-gray-900 mb-4">Set Category Budget</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <select
            className="input-field"
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            required
          >
            <option value="">Select expense category</option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            step="0.01"
            className="input-field"
            placeholder="Monthly limit"
            value={form.amount}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
            required
          />
          <button type="submit" className="btn-primary inline-flex items-center justify-center gap-2" disabled={saving}>
            <HiPlus className="w-5 h-5" />
            {saving ? 'Saving...' : 'Save Budget'}
          </button>
        </div>
      </form>

      {/* Budget Cards */}
      {loading ? (
        <LoadingSpinner />
      ) : budgets.length === 0 ? (
        <div className="card">
          <EmptyState
            title="No budgets set for this month"
            description="Use the form above to set spending limits per category."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map((b) => {
            const pct = b.amount > 0 ? Math.min((b.spent / b.amount) * 100, 100) : 0
            const over = b.spent > b.amount
            const barColor = over ? 'bg-red-500' : pct >= 80 ? 'bg-amber-500' : 'bg-blue-600'

            return (
              <div key={b._id} className="card space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{CATEGORY_ICONS[b.category] || '💸'}</span>
                    <div>
                      <h4 className="font-bold text-gray-900">{b.category}</h4>
                      <p className="text-xs text-gray-500">
                        {formatCurrency(b.spent, currency)} of {formatCurrency(b.amount, currency)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setDeleteTarget(b)}
                    className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
                    title="Delete budget"
                  >
                    <HiOutlineTrash className="w-4 h-4" />
                  </button>
                </div>

                <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-300 ${barColor}`} style={{ width: `${pct}%` }} />
                </div>

                <div className="flex justify-between text-xs font-medium">
                  <span className={over ? 'text-red-600' : 'text-gray-500'}>
                    {over
                      ? `Over by ${formatCurrency(b.spent - b.amount, currency)}`
                      : `${formatCurrency(b.remaining, currency)} remaining`}
                  </span>
                  <span className="text-gray-700">{pct.toFixed(0)}%</span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Budget?"
        description="This budget limit will be removed for the selected month."
      />
    </div>
  )
}
