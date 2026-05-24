import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { notificationsApi } from '@/api/axios'
import {
  FiBell, FiCheck, FiCheckCircle, FiTrash2,
  FiBook, FiDollarSign, FiBookmark, FiAlertCircle, FiZap, FiStar
} from 'react-icons/fi'

const typeConfig = {
  borrow: { icon: FiBook, color: 'text-indigo-400', bg: 'bg-indigo-500/15' },
  return: { icon: FiCheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/15' },
  overdue: { icon: FiAlertCircle, color: 'text-rose-400', bg: 'bg-rose-500/15' },
  reservation: { icon: FiBookmark, color: 'text-amber-400', bg: 'bg-amber-500/15' },
  fine: { icon: FiDollarSign, color: 'text-orange-400', bg: 'bg-orange-500/15' },
  system: { icon: FiZap, color: 'text-violet-400', bg: 'bg-violet-500/15' },
  recommendation: { icon: FiStar, color: 'text-cyan-400', bg: 'bg-cyan-500/15' },
}

export default function Notifications() {
  const qc = useQueryClient()
  const [filter, setFilter] = useState('all')

  const { data, isLoading } = useQuery({
    queryKey: ['notifications-page', filter],
    queryFn: () => notificationsApi.getAll({
      per_page: 50,
      unread: filter === 'unread' ? true : undefined,
    }).then(r => r.data),
  })

  const markReadMutation = useMutation({
    mutationFn: (id) => notificationsApi.markRead(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] })
      qc.invalidateQueries({ queryKey: ['notifications-page'] })
    },
  })

  const markAllMutation = useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => {
      toast.success('All notifications marked as read')
      qc.invalidateQueries({ queryKey: ['notifications'] })
      qc.invalidateQueries({ queryKey: ['notifications-page'] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => notificationsApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] })
      qc.invalidateQueries({ queryKey: ['notifications-page'] })
    },
  })

  const notifications = data?.data?.data || []
  const unreadCount = data?.unread_count || 0

  const filteredNotifs = filter === 'unread'
    ? notifications.filter(n => !n.is_read)
    : notifications

  return (
    <>
      <div className="space-y-5 max-w-3xl">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white">Notifications</h1>
            {unreadCount > 0 && (
              <span className="badge bg-rose-500/20 text-rose-400 text-xs px-2">
                {unreadCount} unread
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button onClick={() => markAllMutation.mutate()}
              disabled={markAllMutation.isPending}
              className="btn-secondary text-sm">
              <FiCheck /> Mark all read
            </button>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2">
          {['all', 'unread'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all capitalize
                ${filter === f ? 'bg-indigo-600 text-white' : 'text-white/40 hover:text-white hover:bg-white/5'}`}>
              {f}
            </button>
          ))}
        </div>

        {/* Notifications list */}
        <div className="space-y-2">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="glass-card p-4 flex gap-3">
                <div className="skeleton w-10 h-10 rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-3 w-48 rounded" />
                  <div className="skeleton h-3 w-full rounded" />
                  <div className="skeleton h-2 w-20 rounded" />
                </div>
              </div>
            ))
          ) : filteredNotifs.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <FiBell className="text-4xl text-white/20 mx-auto mb-3" />
              <p className="text-white/30 text-sm">No notifications</p>
            </div>
          ) : (
            <AnimatePresence>
              {filteredNotifs.map((notif, i) => {
                const config = typeConfig[notif.type] || typeConfig.system
                const Icon = config.icon
                return (
                  <motion.div
                    key={notif.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: i * 0.03 }}
                    className={`glass-card p-4 flex gap-3 transition-all
                      ${!notif.is_read ? 'border-l-2 border-l-indigo-500' : ''}`}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${config.bg}`}>
                      <Icon className={`${config.color} text-base`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={`text-sm font-semibold ${notif.is_read ? 'text-white/60' : 'text-white/90'}`}>
                          {notif.title}
                        </p>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          {!notif.is_read && (
                            <button onClick={() => markReadMutation.mutate(notif.id)}
                              className="w-6 h-6 rounded flex items-center justify-center text-white/30 hover:text-emerald-400 transition-colors"
                              title="Mark as read">
                              <FiCheck className="text-xs" />
                            </button>
                          )}
                          <button onClick={() => deleteMutation.mutate(notif.id)}
                            className="w-6 h-6 rounded flex items-center justify-center text-white/30 hover:text-rose-400 transition-colors"
                            title="Delete">
                            <FiTrash2 className="text-xs" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-white/40 mt-0.5 leading-relaxed">{notif.message}</p>
                      <p className="text-[10px] text-white/20 mt-1.5">
                        {format(new Date(notif.created_at), 'MMM d, yyyy · h:mm a')}
                      </p>
                    </div>
                    {!notif.is_read && (
                      <div className="w-2 h-2 rounded-full bg-indigo-500 flex-shrink-0 mt-1 pulse-dot" />
                    )}
                  </motion.div>
                )
              })}
            </AnimatePresence>
          )}
        </div>
      </div>
    </>
  )
}
