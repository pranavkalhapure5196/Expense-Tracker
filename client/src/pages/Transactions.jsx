import { useState, useEffect, useCallback } from 'react'
import { HiPlus, HiOutlineSearch, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi'
import { transactionAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { ALL_CATEGORIES, CATEGORY_ICONS } from '../utils/constants'
import { formatCurrency, formatDate } from '../utils/formatters'
import TransactionModal from '../components/ui/TransactionModal'
import ConfirmModal from '../components/ui/ConfirmModal'
import EmptyState from '../components/ui/EmptyState'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

export default function Transactions() {
  const { user } = useAuth()
  const currency = user?.currency || 'USD'

  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ type: 'all', category: 'all', search: '', page: 1 })
  const [pagination, setPagination] = useState({ total: 0, pages: 1, currentPage: 1 })

  const [modalOpen, setModalOpen] = useState(false)
  const [editingTx, setEditingTx] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchTransactions = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await transactionAPI.getAll(filters)
      setTransactions(data.transactions || [])
      setPagination({ total: data.total || 0, pages: data.pages || 1, currentPage: data.currentPage || 1 })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load transactions')
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    fetchTransactions()
  }, [fetchTransactions])

  const handleEdit = (tx) => {
    setEditingTx(tx)
    setModalOpen(true)
  }

  const handleAdd = () => {
    setEditingTx(null)
    setModalOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await transactionAPI.delete(deleteTarget._id)
      toast.success('Transaction deleted')
      setDeleteTarget(null)
      fetchTransactions()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete transaction')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transactions</h1>
          <p className="text-sm text-gray-500">{pagination.total} total records</p>
        </div>
        <button onClick={handleAdd} className="btn-primary inline-flex items-center gap-2 self-start sm:self-auto">
          <HiPlus className="w-5 h-5" />
          Add Transaction
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative">
            <HiOutlineSearch className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              className="input-field pl-10"
              placeholder="Search description or category..."
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value, page: 1 }))}
            />
          </div>
          <select
            className="input-field"
            value={filters.type}
            onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value, page: 1 }))}
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select
            className="input-field"
            value={filters.category}
            onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value, page: 1 }))}
          >
            <option value="all">All Categories</option>
            {ALL_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <LoadingSpinner />
        ) : transactions.length === 0 ? (
          <EmptyState
            title="No transactions found"
            description="Try adjusting your filters or add a new transaction."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase bg-gray-50">
                  <th className="py-3.5 px-6">Category</th>
                  <th className="py-3.5 px-6">Description</th>
                  <th className="py-3.5 px-6">Date</th>
                  <th className="py-3.5 px-6">Type</th>
                  <th className="py-3.5 px-6 text-right">Amount</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {transactions.map((tx) => (
                  <tr key={tx._id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6 font-medium text-gray-900">
                      <span className="inline-flex items-center gap-2">
                        <span>{CATEGORY_ICONS[tx.category] || '💸'}</span>
                        {tx.category}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-gray-600 max-w-xs truncate">
                      {tx.description || '—'}
                    </td>
                    <td className="py-4 px-6 text-gray-500">{formatDate(tx.date)}</td>
                    <td className="py-4 px-6">
                      <span className={tx.type === 'income' ? 'badge-income' : 'badge-expense'}>
                        {tx.type}
                      </span>
                    </td>
                    <td className={`py-4 px-6 text-right font-bold ${tx.type === 'income' ? 'text-emerald-600' : 'text-red-500'}`}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount, currency)}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => handleEdit(tx)}
                          className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-blue-600"
                          title="Edit"
                        >
                          <HiOutlinePencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(tx)}
                          className="p-1.5 rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600"
                          title="Delete"
                        >
                          <HiOutlineTrash className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 text-sm">
            <span className="text-gray-500">
              Page {pagination.currentPage} of {pagination.pages}
            </span>
            <div className="flex gap-2">
              <button
                disabled={pagination.currentPage <= 1}
                onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
                className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-50"
              >
                Previous
              </button>
              <button
                disabled={pagination.currentPage >= pagination.pages}
                onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
                className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <TransactionModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditingTx(null) }}
        onSuccess={fetchTransactions}
        transaction={editingTx}
      />

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Transaction?"
        description="This transaction will be permanently removed."
      />
    </div>
  )
}
