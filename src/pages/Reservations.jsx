import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { useAuth } from '@/context/AuthContext'
import DataTable from '@/components/ui/DataTable'
import Modal from '@/components/ui/Modal'
import { reservationsApi, booksApi } from '@/api/axios'
import { FiBookmark, FiX, FiClock, FiBook, FiUser, FiHash } from 'react-icons/fi'
import { format, formatDistanceToNow } from 'date-fns'

const statusColors = {
  pending: 'status-pending',
  fulfilled: 'status-fulfilled',
  cancelled: 'status-cancelled',
  expired: 'status-cancelled',
}

export default function Reservations() {
  const { user, canManageBooks } = useAuth()
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [cancelId, setCancelId] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['reservations', page, statusFilter],
    queryFn: () => reservationsApi.getAll({ page, status: statusFilter || undefined }).then(r => r.data),
  })

  const cancelMutation = useMutation({
    mutationFn: (id) => reservationsApi.cancel(id),
    onSuccess: () => {
      toast.success('Reservation cancelled')
      qc.invalidateQueries({ queryKey: ['reservations'] })
      setCancelId(null)
    },
    onError: () => toast.error('Failed to cancel'),
  })

  const reservations = data?.data?.data || []
  const pagination = data?.data

  const columns = [
    {
      key: 'book',
      label: 'Book',
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-10 rounded bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
            <FiBook className="text-indigo-400 text-sm" />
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
      label: 'Student',
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(row.user?.name || 'U')}&background=6366f1&color=fff&size=32`}
            className="w-6 h-6 rounded-full" alt="" />
          <div>
            <p className="text-sm text-white/80">{row.user?.name}</p>
            <p className="text-xs text-white/30">{row.user?.student_id}</p>
          </div>
        </div>
      )
    }] : []),
    {
      key: 'queue_position',
      label: 'Queue #',
      sortable: true,
      render: (v) => <span className="text-indigo-400 font-semibold">#{v}</span>
    },
    {
      key: 'reserved_at',
      label: 'Reserved',
      render: (v) => v ? (
        <div>
          <p className="text-sm text-white/70">{format(new Date(v), 'MMM d, yyyy')}</p>
          <p className="text-xs text-white/30">{formatDistanceToNow(new Date(v), { addSuffix: true })}</p>
        </div>
      ) : '—'
    },
    {
      key: 'expiry_date',
      label: 'Expires',
      render: (v) => v ? (
        <div className="flex items-center gap-1 text-amber-400">
          <FiClock className="text-xs" />
          <span className="text-sm">{format(new Date(v), 'MMM d, yyyy')}</span>
        </div>
      ) : '—'
    },
    {
      key: 'status',
      label: 'Status',
      render: (v) => (
        <span className={`badge text-xs px-2 py-0.5 ${statusColors[v] || 'status-pending'}`}>
          {v}
        </span>
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => row.status === 'pending' && (
        <button onClick={() => setCancelId(row.id)}
          className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 transition-colors">
          <FiX className="text-xs" /> Cancel
        </button>
      )
    },
  ]

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Reservations</h1>
            <p className="text-sm text-white/40 mt-0.5">Manage book reservations and queue</p>
          </div>
          <div className="flex items-center gap-2">
            <FiBookmark className="text-indigo-400 text-lg" />
            <span className="text-white/50 text-sm">{pagination?.total || 0} total</span>
          </div>
        </div>

        {/* Filters */}
        <div className="glass-card p-4 flex flex-wrap items-center gap-3">
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}
            className="input-dark h-9 w-40 text-sm">
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="fulfilled">Fulfilled</option>
            <option value="cancelled">Cancelled</option>
            <option value="expired">Expired</option>
          </select>
        </div>

        {/* Table */}
        <DataTable
          columns={columns}
          data={reservations}
          loading={isLoading}
          pagination={pagination}
          onPageChange={setPage}
          emptyText="No reservations found"
        />
      </div>

      {/* Cancel confirmation */}
      <Modal isOpen={!!cancelId} onClose={() => setCancelId(null)} title="Cancel Reservation" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-white/60">Are you sure you want to cancel this reservation? Your queue position will be lost.</p>
          <div className="flex gap-3">
            <button onClick={() => setCancelId(null)} className="btn-secondary flex-1">Keep Reservation</button>
            <button
              onClick={() => cancelMutation.mutate(cancelId)}
              disabled={cancelMutation.isPending}
              className="btn-danger flex-1"
            >
              {cancelMutation.isPending ? 'Cancelling...' : 'Cancel Reservation'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  )
}
