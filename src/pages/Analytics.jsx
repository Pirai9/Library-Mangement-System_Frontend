import { useState } from 'react'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { analyticsApi } from '@/api/axios'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { FiBarChart2, FiDownload, FiTrendingUp, FiUsers, FiDollarSign, FiBook } from 'react-icons/fi'
import { format } from 'date-fns'

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#06b6d4']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="px-3 py-2 rounded-lg text-xs"
      style={{ background: 'rgba(15,15,26,0.95)', border: '1px solid rgba(99,102,241,0.3)' }}>
      <p className="text-white/70 mb-1">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-white font-medium">{p.name}: {p.value}</span>
        </div>
      ))}
    </div>
  )
}

export default function Analytics() {
  const [year, setYear] = useState(new Date().getFullYear())

  const { data: monthly, isLoading: ml } = useQuery({
    queryKey: ['analytics-monthly', year],
    queryFn: () => analyticsApi.monthlyBorrowings(year).then(r => r.data),
  })

  const { data: catData } = useQuery({
    queryKey: ['analytics-categories'],
    queryFn: () => analyticsApi.categoryDistribution().then(r => r.data),
  })

  const { data: topBorrowersData } = useQuery({
    queryKey: ['analytics-top-borrowers'],
    queryFn: () => analyticsApi.topBorrowers().then(r => r.data),
  })

  const { data: fineData } = useQuery({
    queryKey: ['analytics-fines'],
    queryFn: () => analyticsApi.fineStats().then(r => r.data),
  })

  const { data: summaryData } = useQuery({
    queryKey: ['analytics-summary'],
    queryFn: () => analyticsApi.summary().then(r => r.data),
  })

  const monthlyChart = monthly?.data || []
  const categories = catData?.data || []
  const topBorrowers = topBorrowersData?.data || []
  const fines = fineData?.data || {}
  const summary = summaryData?.data || {}

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Analytics & Reports</h1>
            <p className="text-sm text-white/40 mt-0.5">Insights and performance metrics</p>
          </div>
          <div className="flex items-center gap-3">
            <select value={year} onChange={e => setYear(Number(e.target.value))}
              className="input-dark h-9 w-28 text-sm">
              {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
            <button className="btn-secondary text-sm">
              <FiDownload className="text-sm" /> Export
            </button>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'This Month Borrows', value: summary.this_month_borrows, icon: FiBook, color: 'text-indigo-400', growth: summary.borrow_growth },
            { label: 'New Users', value: summary.new_users_this_month, icon: FiUsers, color: 'text-emerald-400' },
            { label: 'New Books', value: summary.new_books_this_month, icon: FiBook, color: 'text-violet-400' },
            { label: 'Pending Fines', value: `$${parseFloat(fines.unpaid || 0).toFixed(0)}`, icon: FiDollarSign, color: 'text-rose-400' },
          ].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }} className="glass-card p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-white/40 uppercase tracking-wider">{s.label}</p>
                <s.icon className={`${s.color} text-sm`} />
              </div>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value ?? '—'}</p>
              {s.growth !== undefined && (
                <p className={`text-xs mt-1 ${s.growth >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {s.growth >= 0 ? '↑' : '↓'} {Math.abs(s.growth)}% vs last month
                </p>
              )}
            </motion.div>
          ))}
        </div>

        {/* Monthly Borrowings Chart */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold text-white/70 mb-4">Monthly Borrowings vs Returns — {year}</h2>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={monthlyChart}>
              <defs>
                <linearGradient id="colorBorrowed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorReturned" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }} />
              <Area type="monotone" dataKey="borrowed" stroke="#6366f1" strokeWidth={2} fill="url(#colorBorrowed)" name="Borrowed" />
              <Area type="monotone" dataKey="returned" stroke="#10b981" strokeWidth={2} fill="url(#colorReturned)" name="Returned" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Category Distribution */}
          <div className="glass-card p-5">
            <h2 className="text-sm font-semibold text-white/70 mb-4">Books by Category</h2>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={categories} cx="50%" cy="50%" innerRadius={55} outerRadius={90}
                  dataKey="books_count" nameKey="name" paddingAngle={3}>
                  {categories.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Fine Stats */}
          <div className="glass-card p-5">
            <h2 className="text-sm font-semibold text-white/70 mb-4">Fine Collection (Last 6 Months)</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={fines.monthly || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="amount" name="Fine ($)" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              {[
                { label: 'Total', val: `$${parseFloat(fines.total || 0).toFixed(0)}`, color: 'text-white' },
                { label: 'Collected', val: `$${parseFloat(fines.paid || 0).toFixed(0)}`, color: 'text-emerald-400' },
                { label: 'Pending', val: `$${parseFloat(fines.unpaid || 0).toFixed(0)}`, color: 'text-rose-400' },
              ].map(s => (
                <div key={s.label} className="rounded-lg p-2" style={{ background: 'rgba(255,255,255,0.04)' }}>
                  <p className={`text-lg font-bold ${s.color}`}>{s.val}</p>
                  <p className="text-xs text-white/30">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Borrowers */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold text-white/70 mb-4">Top Borrowers</h2>
          <div className="space-y-3">
            {topBorrowers.length === 0 ? (
              <p className="text-center text-white/30 text-sm py-6">No data available</p>
            ) : topBorrowers.slice(0, 8).map((u, i) => (
              <div key={u.id} className="flex items-center gap-3">
                <span className="text-xs text-white/30 w-5 text-right">{i + 1}</span>
                <img src={u.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=6366f1&color=fff&size=32`}
                  className="w-7 h-7 rounded-lg object-cover" alt="" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-white/80 truncate">{u.name}</p>
                    <span className="text-xs font-bold text-indigo-400 ml-2">{u.total_borrows} books</span>
                  </div>
                  <div className="h-1.5 rounded-full mt-1 overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(u.total_borrows / (topBorrowers[0]?.total_borrows || 1)) * 100}%` }}
                      transition={{ duration: 0.8, delay: i * 0.1 }}
                      className="h-full rounded-full"
                      style={{ background: `linear-gradient(90deg, ${COLORS[i % COLORS.length]}, ${COLORS[(i + 1) % COLORS.length]})` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
