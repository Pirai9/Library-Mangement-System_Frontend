import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  FiChevronUp, FiChevronDown, FiChevronLeft,
  FiChevronRight, FiSearch
} from 'react-icons/fi'

export default function DataTable({
  columns, data, loading, pagination,
  onPageChange, searchable = false, onSearch,
  emptyText = 'No records found',
}) {
  const [sortKey, setSortKey] = useState(null)
  const [sortDir, setSortDir] = useState('asc')
  const [localSearch, setLocalSearch] = useState('')

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  const sorted = useMemo(() => {
    if (!sortKey) return data
    return [...data].sort((a, b) => {
      const va = a[sortKey] ?? ''
      const vb = b[sortKey] ?? ''
      return sortDir === 'asc'
        ? String(va).localeCompare(String(vb))
        : String(vb).localeCompare(String(va))
    })
  }, [data, sortKey, sortDir])

  const handleSearch = (e) => {
    setLocalSearch(e.target.value)
    onSearch?.(e.target.value)
  }

  const skeletonRows = Array.from({ length: 5 })

  return (
    <div className="glass-card overflow-hidden">
      {searchable && (
        <div className="px-5 py-3 border-b border-white/5">
          <div className="relative max-w-xs">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm" />
            <input
              className="input-dark pl-9 h-9 text-sm"
              placeholder="Search..."
              value={localSearch}
              onChange={handleSearch}
            />
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              {columns.map((col) => (
                <th key={col.key}
                  className="text-left px-5 py-3 text-xs font-semibold text-white/40 uppercase tracking-wider whitespace-nowrap"
                  style={{ cursor: col.sortable ? 'pointer' : 'default' }}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <div className="flex items-center gap-1">
                    {col.label}
                    {col.sortable && (
                      <div className="flex flex-col">
                        <FiChevronUp className={`text-[10px] -mb-0.5 ${sortKey === col.key && sortDir === 'asc' ? 'text-indigo-400' : 'text-white/20'}`} />
                        <FiChevronDown className={`text-[10px] ${sortKey === col.key && sortDir === 'desc' ? 'text-indigo-400' : 'text-white/20'}`} />
                      </div>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-white/[0.04]">
            {loading ? (
              skeletonRows.map((_, i) => (
                <tr key={i}>
                  {columns.map((col) => (
                    <td key={col.key} className="px-5 py-3.5">
                      <div className="skeleton h-4 rounded w-full max-w-[120px]" />
                    </td>
                  ))}
                </tr>
              ))
            ) : sorted.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="text-center py-12 text-white/30 text-sm">
                  {emptyText}
                </td>
              </tr>
            ) : (
              sorted.map((row, i) => (
                <motion.tr
                  key={row.id || i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="table-row-hover transition-colors"
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-5 py-3.5 text-sm text-white/70 whitespace-nowrap">
                      {col.render ? col.render(row[col.key], row) : (row[col.key] ?? '—')}
                    </td>
                  ))}
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-white/5">
          <p className="text-xs text-white/30">
            Showing {pagination.from || 0}–{pagination.to || 0} of {pagination.total || 0}
          </p>
          <div className="flex items-center gap-1">
            <button
              disabled={pagination.current_page === 1}
              onClick={() => onPageChange(pagination.current_page - 1)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-white/40 hover:text-white
                hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <FiChevronLeft className="text-sm" />
            </button>
            {Array.from({ length: Math.min(pagination.last_page, 7) }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => onPageChange(page)}
                className={`w-7 h-7 rounded-lg text-xs font-medium transition-all
                  ${page === pagination.current_page
                    ? 'bg-indigo-600 text-white'
                    : 'text-white/40 hover:text-white hover:bg-white/5'
                  }`}
              >
                {page}
              </button>
            ))}
            <button
              disabled={pagination.current_page === pagination.last_page}
              onClick={() => onPageChange(pagination.current_page + 1)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-white/40 hover:text-white
                hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <FiChevronRight className="text-sm" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
