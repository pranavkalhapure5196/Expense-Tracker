import { HiOutlineExclamationCircle } from 'react-icons/hi'

export default function EmptyState({ title = 'No data found', description = '', icon }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-5xl mb-4">{icon || <HiOutlineExclamationCircle className="w-12 h-12 text-gray-300" />}</div>
      <h3 className="text-base font-semibold text-gray-700 mb-1">{title}</h3>
      {description && <p className="text-sm text-gray-500 max-w-sm">{description}</p>}
    </div>
  )
}
