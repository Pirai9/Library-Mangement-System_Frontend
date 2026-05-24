import { motion } from 'framer-motion'
import CountUp from 'react-countup'
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi'

const SafeCountUp = typeof CountUp === 'function' ? CountUp : (CountUp?.default || 'span')

export default function StatCard({ title, value, icon: Icon, color, trend, trendValue, prefix = '', suffix = '', loading = false }) {
  const colorMap = {
    indigo: {
      bg: 'rgba(99,102,241,0.15)',
      border: 'rgba(99,102,241,0.3)',
      icon: 'text-indigo-400',
      glow: '0 0 20px rgba(99,102,241,0.2)',
    },
    emerald: {
      bg: 'rgba(16,185,129,0.15)',
      border: 'rgba(16,185,129,0.3)',
      icon: 'text-emerald-400',
      glow: '0 0 20px rgba(16,185,129,0.2)',
    },
    amber: {
      bg: 'rgba(245,158,11,0.15)',
      border: 'rgba(245,158,11,0.3)',
      icon: 'text-amber-400',
      glow: '0 0 20px rgba(245,158,11,0.2)',
    },
    rose: {
      bg: 'rgba(244,63,94,0.15)',
      border: 'rgba(244,63,94,0.3)',
      icon: 'text-rose-400',
      glow: '0 0 20px rgba(244,63,94,0.2)',
    },
    violet: {
      bg: 'rgba(139,92,246,0.15)',
      border: 'rgba(139,92,246,0.3)',
      icon: 'text-violet-400',
      glow: '0 0 20px rgba(139,92,246,0.2)',
    },
    cyan: {
      bg: 'rgba(6,182,212,0.15)',
      border: 'rgba(6,182,212,0.3)',
      icon: 'text-cyan-400',
      glow: '0 0 20px rgba(6,182,212,0.2)',
    },
  }

  const c = colorMap[color] || colorMap.indigo

  if (loading) {
    return (
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="skeleton h-3 w-24 rounded" />
          <div className="skeleton w-10 h-10 rounded-xl" />
        </div>
        <div className="skeleton h-8 w-20 rounded mt-2" />
        <div className="skeleton h-2 w-16 rounded mt-2" />
      </div>
    )
  }

  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: c.glow }}
      transition={{ duration: 0.2 }}
      className="glass-card p-5"
    >
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-medium text-white/50 uppercase tracking-wider">{title}</p>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: c.bg, border: `1px solid ${c.border}` }}>
          <Icon className={`${c.icon} text-base`} />
        </div>
      </div>

      <div className="flex items-end justify-between">
        <div>
          <p className="text-2xl font-bold text-white">
            {prefix}
            <SafeCountUp end={typeof value === 'number' ? value : 0} duration={1.5} separator="," />
            {suffix}
          </p>
          {trend !== undefined && (
            <div className={`flex items-center gap-1 mt-1 text-xs font-medium
              ${trend >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {trend >= 0 ? <FiTrendingUp /> : <FiTrendingDown />}
              <span>{Math.abs(trend)}% {trendValue || (trend >= 0 ? 'increase' : 'decrease')}</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
