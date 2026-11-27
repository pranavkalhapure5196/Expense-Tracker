import { useState, useEffect } from 'react'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, PieChart, Pie, Cell, Legend
} from 'recharts'
import { transactionAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { formatCurrency, formatMonthYear } from '../utils/formatters'
import { CATEGORY_COLORS } from '../utils/constants'
import StatCard from '../components/ui/StatCard'
import EmptyState from '../components/ui/EmptyState'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { HiOutlineTrendingUp, HiOutlineTrendingDown, HiOutlineChartPie } from 'react-icons/hi'
import toast from 'react-hot-toast'

export default function Analytics() {
  const { user } = useAuth()
  const currency = user?.currency || 'USD'
  const [summary, setSummary] = useState(null)
  const [categoryStats, setCategoryStats] = useState([])
  const [monthlyTrend, setMonthlyTrend] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    transactionAPI.getSummary()
      .then(({ data }) => {
        setSummary(data.summary)
        setCategoryStats(data.categoryStats || [])
        setMonthlyTrend(
          (data.monthlyTrend || []).map((m) => ({
            ...m,
            label: formatMonthYear(m.month),
            net: (m.income || 0) - (m.expense || 0),
          }))
        )
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || 'Failed to load analytics')
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner />

  const totalCategoryExpense = categoryStats.reduce((sum, c) => sum + c.total, 0)
  const savingsRate = summary?.monthlyIncome > 0
    ? (((summary.monthlyIncome - summary.monthlyExpense) / summary.monthlyIncome) * 100).toFixed(1)
    : '0.0'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-sm text-gray-500">Detailed breakdown of your income, expenses, and savings</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Monthly Savings Rate"
          value={`${savingsRate}%`}
          subtitle="Of monthly income saved"
          color="blue"
          icon={<HiOutlineChartPie className="w-5 h-5" />}
        />
        <StatCard
          title="Top Expense Category"
          value={categoryStats[0]?._id || 'N/A'}
          subtitle={categoryStats[0] ? formatCurrency(categoryStats[0].total, currency) : 'No expenses yet'}
          color="red"
          icon={<HiOutlineTrendingDown className="w-5 h-5" />}
        />
        <StatCard
          title="Net Monthly Cash Flow"
          value={formatCurrency(summary?.monthlyBalance ?? 0, currency)}
          subtitle="Income minus expenses"
          color="green"
          icon={<HiOutlineTrendingUp className="w-5 h-5" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <div className="card">
          <h3 className="text-base font-bold text-gray-900 mb-4">6-Month Cash Flow</h3>
          {monthlyTrend.length === 0 ? (
            <EmptyState title="No monthly data yet" />
          ) : (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip formatter={(val) => formatCurrency(val, currency)} />
                  <Legend />
                  <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Category Breakdown */}
        <div className="card">
          <h3 className="text-base font-bold text-gray-900 mb-4">Expense Breakdown (This Month)</h3>
          {categoryStats.length === 0 ? (
            <EmptyState title="No expenses recorded this month" />
          ) : (
            <div className="space-y-4">
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryStats}
                      dataKey="total"
                      nameKey="_id"
                      cx="50%"
                      cy="50%"
                      outerRadius={85}
                    >
                      {categoryStats.map((entry) => (
                        <Cell key={entry._id} fill={CATEGORY_COLORS[entry._id] || '#94a3b8'} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val) => formatCurrency(val, currency)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {categoryStats.map((cat) => {
                  const pct = totalCategoryExpense > 0 ? ((cat.total / totalCategoryExpense) * 100).toFixed(1) : 0
                  return (
                    <div key={cat._id} className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-gray-700">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: CATEGORY_COLORS[cat._id] || '#94a3b8' }}
                        />
                        {cat._id}
                      </span>
                      <span className="font-semibold text-gray-900">
                        {formatCurrency(cat.total, currency)} ({pct}%)
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
