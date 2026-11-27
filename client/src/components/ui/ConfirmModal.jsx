import { HiOutlineExclamationCircle, HiX } from 'react-icons/hi'
import LoadingSpinner from './LoadingSpinner'

export default function ConfirmModal({ open, onClose, onConfirm, loading, title = 'Are you sure?', description = 'This action cannot be undone.' }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm animate-slide-in p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
            <HiOutlineExclamationCircle className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">{title}</h3>
            <p className="text-sm text-gray-500">{description}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={onConfirm} className="btn-danger flex-1" disabled={loading}>
            {loading ? <LoadingSpinner size="sm" /> : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}
