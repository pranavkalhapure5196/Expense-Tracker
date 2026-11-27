import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  HiPlus, HiOutlineCash, HiOutlineTrendingUp,
  HiOutlineTrendingDown, HiOutlineCreditCard
} from 'react-icons/hi'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, PieChart, Pie, Cell
} from 'recharts'
import { transactionAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { formatCurrency, formatDate, formatMonthYear } from '../utils/formatters'
import { CATEGORY_ICONS, CATEGORY_COLORS } from '../utils/constants'
import StatCard from '../components/ui/StatCard'
import TransactionModal from '../components/ui/TransactionModal'
import EmptyState from '../components/ui/EmptyState'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

export default function Dashboard() {
  const { user } = useAuth()
  const currency = user?.currency || 'USD'
  const [summary, setSummary] = useState(null)
  const [categoryStats, setCategoryStats] = useState([])
  const [monthlyTrend, setMonthlyTrend] = useState([])
  const [recentTransactions, setRecentTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)

  const fetchData = useCallback(async () => {
    try {
      const [summaryRes, txRes] = await Promise.all([
        transactionAPI.getSummary(),
        transactionAPI.getAll({ limit: 5 }),
      ])
      setSummary(summaryRes.data.summary)
      setCategoryStats(summaryRes.data.categoryStats || [])
      setMonthlyTrend(
        (summaryRes.data.monthlyTrend || []).map((m) => ({
          ...m,
          label: formatMonthYear(m.month),
        }))
      )
      setRecentTransactions(txRes.data.transactions || [])
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  if (loading) return <LoadingSpinner />

  const balance = summary?.balance ?? 0

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}!
          </h1>
          <p className="text-sm text-gray-500">Here&apos;s an overview of your finances</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="btn-primary inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <HiPlus className="w-5 h-5" />
          Add Transaction
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Balance"
          value={`${balance < 0 ? '-' : ''}${formatCurrency(balance, currency)}`}
          subtitle="All-time net balance"
          color="blue"
          icon={<HiOutlineCreditCard className="w-5 h-5" />}
        />
        <StatCard
          title="Monthly Income"
          value={formatCurrency(summary?.monthlyIncome ?? 0, currency)}
          subtitle="This month"
          color="green"
          icon={<HiOutlineTrendingUp className="w-5 h-5" />}
        />
        <StatCard
          title="Monthly Expenses"
          value={formatCurrency(summary?.monthlyExpense ?? 0, currency)}
          subtitle="This month"
          color="red"
          icon={<HiOutlineTrendingDown className="w-5 h-5" />}
        />
        <StatCard
          title="All-Time Income"
          value={formatCurrency(summary?.totalIncome ?? 0, currency)}
          subtitle={`Spent: ${formatCurrency(summary?.totalExpense ?? 0, currency)}`}
          color="purple"
          icon={<HiOutlineCash className="w-5 h-5" />}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-2">
          <h3 className="text-base font-bold text-gray-900 mb-4">Income vs Expenses (Last 6 Months)</h3>
          {monthlyTrend.length === 0 ? (
            <EmptyState title="No trend data yet" description="Add transactions to see your monthly cash flow." />
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip formatter={(val) => formatCurrency(val, currency)} />
                  <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="text-base font-bold text-gray-900 mb-4">This Month&apos;s Spending</h3>
          {categoryStats.length === 0 ? (
            <EmptyState title="No expenses this month" description="Expenses by category will appear here." />
          ) : (
            <>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryStats}
                      dataKey="total"
                      nameKey="_id"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={3}
                    >
                      {categoryStats.map((entry) => (
                        <Cell key={entry._id} fill={CATEGORY_COLORS[entry._id] || '#94a3b8'} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val) => formatCurrency(val, currency)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 mt-2 max-h-32 overflow-y-auto">
                {categoryStats.map((cat) => (
                  <div key={cat._id} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-gray-700">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: CATEGORY_COLORS[cat._id] || '#94a3b8' }}
                      />
                      {cat._id}
                    </span>
                    <span className="font-semibold text-gray-900">{formatCurrency(cat.total, currency)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-gray-900">Recent Transactions</h3>
          <Link to="/transactions" className="text-sm font-semibold text-blue-600 hover:underline">
            View all
          </Link>
        </div>
        {recentTransactions.length === 0 ? (
          <EmptyState title="No transactions yet" description="Click Add Transaction to record your first entry." />
        ) : (
          <div className="divide-y divide-gray-100">
            {recentTransactions.map((tx) => (
              <div key={tx._id} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-lg flex-shrink-0">
                    {CATEGORY_ICONS[tx.category] || '💸'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {tx.description || tx.category}
                    </p>
                    <p className="text-xs text-gray-500">
                      {tx.category} · {formatDate(tx.date)}
                    </p>
                  </div>
                </div>
                <span className={`text-sm font-bold flex-shrink-0 ${tx.type === 'income' ? 'text-emerald-600' : 'text-red-500'}`}>
                  {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount, currency)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <TransactionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchData}
      />
    </div>
  )
}
