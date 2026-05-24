import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { useAuth } from '@/context/AuthContext'
import DataTable from '@/components/ui/DataTable'
import Modal from '@/components/ui/Modal'
import { borrowingsApi } from '@/api/axios'
import { FiRepeat, FiAlertCircle, FiBook, FiDollarSign, FiCalendar } from 'react-icons/fi'
import { format, formatDistanceToNow, isPast, differenceInDays } from 'date-fns'

export default function BorrowedBooks() {
  const { user, canManageBooks } = useAuth()
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const [returnModal, setReturnModal] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['borrowings', page, statusFilter, search, canManageBooks],
    queryFn: () => {
      const fn = canManageBooks ? borrowingsApi.getAll : borrowingsApi.myBorrowings
      return fn({ page, status: statusFilter || undefined, search: search || undefined }).then(r => r.data)
    },
  })

  const returnMutation = useMutation({
    mutationFn: (id) => borrowingsApi.returnBook(id),
    onSuccess: (res) => {
      const fine = res.data.fine_amount
      if (fine > 0) {
        toast.error(`Book returned! Fine applied: $${fine}`, { duration: 5000 })
      } else {
        toast.success('Book returned successfully!')
      }
      qc.invalidateQueries({ queryKey: ['borrowings'] })
      setReturnModal(null)
    },
    onError: () => toast.error('Failed to return book'),
  })

  const borrowings = data?.data?.data || []
  const pagination = data?.data

  const getStatusBadge = (row) => {
    const isOverdue = row.status === 'active' && isPast(new Date(row.due_date))
    const status = isOverdue ? 'overdue' : row.status
    const labels = { active: 'Active', returned: 'Returned', overdue: 'Overdue' }
    const classes = { active: 'status-active', returned: 'status-returned', overdue: 'status-overdue' }
    return (
      <span className={`badge text-xs px-2 py-0.5 ${classes[status] || 'status-active'}`}>
        {labels[status] || status}
      </span>
    )
  }

  const getDueDateDisplay = (row) => {
    const due = new Date(row.due_date)
    const isOverdue = row.status !== 'returned' && isPast(due)
    const daysOverdue = isOverdue ? differenceInDays(new Date(), due) : 0
    return (
      <div>
        <p className={`text-sm ${isOverdue ? 'text-rose-400' : 'text-white/70'}`}>
          {format(due, 'MMM d, yyyy')}
        </p>
        {isOverdue && (
          <p className="text-xs text-rose-400">{daysOverdue} days overdue</p>
        )}
        {!isOverdue && row.status === 'active' && (
          <p className="text-xs text-white/30">
            {formatDistanceToNow(due, { addSuffix: true })}
          </p>
        )}
      </div>
    )
  }

  const columns = [
    {
      key: 'book',
      label: 'Book',
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-10 rounded bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
            {row.book?.cover_image_url
              ? <img src={row.book.cover_image_url} className="w-full h-full object-cover rounded" alt="" />
              : <FiBook className="text-indigo-400 text-sm" />
            }
          </div>
          <div>
            <p className="text-sm font-medium text-white/90">{row.book?.title}</p>
            <p className="text-xs text-white/40">{row.book?.author}</p>
          </div>
        </div>
      )
    },
    ...(canManageBooks ? [{
      key: 'user',
      label: 'Borrower',
      render: (_, row) => (
        <div>
          <p className="text-sm text-white/80">{row.user?.name}</p>
          <p className="text-xs text-white/30">{row.user?.student_id}</p>
        </div>
      )
    }] : []),
    {
      key: 'borrowed_at',
      label: 'Borrowed',
      sortable: true,
      render: (v) => v ? format(new Date(v), 'MMM d, yyyy') : '—'
    },
    { key: 'due_date', label: 'Due Date', render: (_, row) => getDueDateDisplay(row) },
    { key: 'status', label: 'Status', render: (_, row) => getStatusBadge(row) },
    {
      key: 'fine_amount',
      label: 'Fine',
      render: (v, row) => {
        const fine = row.calculated_fine || v || 0
        return fine > 0 ? (
          <div className="flex items-center gap-1 text-rose-400">
            <FiDollarSign className="text-xs" />
            <span className="text-sm font-semibold">{parseFloat(fine).toFixed(2)}</span>
          </div>
        ) : <span className="text-white/20 text-sm">—</span>
      }
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => {
        if (row.status === 'returned') {
          return <span className="text-xs text-white/20">Returned {row.returned_at ? format(new Date(row.returned_at), 'MMM d') : ''}</span>
        }
        if (canManageBooks) {
          return (
            <button onClick={() => setReturnModal(row)}
              className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors">
              <FiRepeat className="text-xs" /> Return
            </button>
          )
        }
        return null
      }
    },
  ]

  const stats = [
    { label: 'Total Borrowed', value: pagination?.total || 0, color: 'text-indigo-400' },
    { label: 'Active', value: (borrowings.filter(b => b.status === 'active')).length, color: 'text-emerald-400' },
    { label: 'Overdue', value: (borrowings.filter(b => b.status === 'overdue' || (b.status === 'active' && isPast(new Date(b.due_date))))).length, color: 'text-rose-400' },
  ]

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Borrowed Books</h1>
            <p className="text-sm text-white/40 mt-0.5">Track all borrowings, due dates, and fines</p>
          </div>
          {canManageBooks && (
            <button onClick={() => borrowingsApi.updateOverdue()}
              className="btn-secondary text-sm">
              Sync Overdue Status
            </button>
          )}
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-4">
          {stats.map(s => (
            <div key={s.label} className="glass-card p-4 text-center">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-white/40 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="glass-card p-4 flex flex-wrap items-center gap-3">
          <input
            className="input-dark h-9 max-w-xs text-sm"
            placeholder={canManageBooks ? "Search by book or student..." : "Search..."}
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
          />
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}
            className="input-dark h-9 w-36 text-sm">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="returned">Returned</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>

        {/* Table */}
        <DataTable
          columns={columns}
          data={borrowings}
          loading={isLoading}
          pagination={pagination}
          onPageChange={setPage}
          emptyText="No borrowings found"
        />
      </div>

      {/* Return Modal */}
      <Modal isOpen={!!returnModal} onClose={() => setReturnModal(null)} title="Return Book" size="sm">
        {returnModal && (
          <div className="space-y-4">
            <div className="glass-card p-4">
              <p className="text-sm font-semibold text-white/90">{returnModal.book?.title}</p>
              <p className="text-xs text-white/40">{returnModal.book?.author}</p>
              {returnModal.calculated_fine > 0 && (
                <div className="mt-3 flex items-center gap-2 text-rose-400">
                  <FiAlertCircle />
                  <p className="text-sm font-medium">
                    Late fine: ${parseFloat(returnModal.calculated_fine).toFixed(2)}
                    ({returnModal.days_overdue} days × $5/day)
                  </p>
                </div>
              )}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setReturnModal(null)} className="btn-secondary flex-1">Cancel</button>
              <button
                onClick={() => returnMutation.mutate(returnModal.id)}
                disabled={returnMutation.isPending}
                className="btn-primary flex-1"
              >
                {returnMutation.isPending ? 'Processing...' : 'Confirm Return'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
