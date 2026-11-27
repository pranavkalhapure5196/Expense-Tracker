import { useLocation } from 'react-router-dom'
import { HiOutlineMenuAlt2, HiOutlineBell } from 'react-icons/hi'
import { useAuth } from '../../context/AuthContext'
import { getInitials } from '../../utils/formatters'

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/transactions': 'Transactions',
  '/analytics': 'Analytics',
  '/budget': 'Budget',
  '/profile': 'Profile',
}

export default function Header({ onMenuClick }) {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const title = PAGE_TITLES[pathname] || 'ExpenseTracker'

  return (
    <header className="bg-white border-b border-gray-100 px-4 lg:px-6 py-4 flex items-center justify-between flex-shrink-0">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-xl hover:bg-gray-100 text-gray-600 transition-colors"
        >
          <HiOutlineMenuAlt2 className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-bold text-gray-900">{title}</h2>
      </div>
      <div className="flex items-center gap-3">
        <button className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 relative transition-colors">
          <HiOutlineBell className="w-5 h-5" />
        </button>
        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
          <span className="text-white text-xs font-bold">{getInitials(user?.name)}</span>
        </div>
      </div>
    </header>
  )
}
