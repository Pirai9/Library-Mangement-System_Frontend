import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/context/AuthContext'
import { useLanguage } from '@/context/LanguageContext'
import {
  FiHome, FiBook, FiTag, FiRepeat, FiBookmark,
  FiBarChart2, FiPlayCircle, FiUsers, FiSettings,
  FiUser, FiBell, FiLogOut, FiChevronLeft,
  FiChevronRight, FiZap, FiShield
} from 'react-icons/fi'
import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

const navItems = [
  { label: 'Dashboard', icon: FiHome, path: '/', roles: ['admin', 'librarian', 'student'] },
  { label: 'Books', icon: FiBook, path: '/books', roles: ['admin', 'librarian', 'student'] },
  { label: 'Categories', icon: FiTag, path: '/categories', roles: ['admin', 'librarian', 'student'] },
  { label: 'Borrowed Books', icon: FiRepeat, path: '/borrowed', roles: ['admin', 'librarian', 'student'] },
  { label: 'Reservations', icon: FiBookmark, path: '/reservations', roles: ['admin', 'librarian', 'student'] },
  { label: 'Digital Library', icon: FiPlayCircle, path: '/digital', roles: ['admin', 'librarian', 'student'] },
  { label: 'Analytics', icon: FiBarChart2, path: '/analytics', roles: ['admin', 'librarian'] },
  { label: 'User Management', icon: FiUsers, path: '/users', roles: ['admin'] },
  { label: 'Notifications', icon: FiBell, path: '/notifications', roles: ['admin', 'librarian', 'student'] },
  { label: 'Profile', icon: FiUser, path: '/profile', roles: ['admin', 'librarian', 'student'] },
  { label: 'Settings', icon: FiSettings, path: '/settings', roles: ['admin', 'librarian', 'student'] },
]

const roleColors = {
  admin: 'text-rose-400',
  librarian: 'text-amber-400',
  student: 'text-emerald-400',
}

const roleBgs = {
  admin: 'bg-rose-500/20',
  librarian: 'bg-amber-500/20',
  student: 'bg-emerald-500/20',
}

const labelKeys = {
  'Dashboard': 'dashboard',
  'Books': 'books',
  'Categories': 'categories',
  'Borrowed Books': 'borrowed_books',
  'Reservations': 'reservations',
  'Digital Library': 'digital_library',
  'Analytics': 'analytics',
  'User Management': 'users',
  'Notifications': 'notifications',
  'Profile': 'profile',
  'Settings': 'settings',
}

export default function Sidebar({ collapsed, setCollapsed }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { t } = useLanguage()
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 768 : false)

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const handleLogout = async () => {
    await logout()
    toast.success('Logged out successfully')
    navigate('/login')
  }

  const filteredNav = navItems.filter(item => item.roles.includes(user?.role))

  return (
    <motion.aside
      animate={{
        x: isMobile ? (collapsed ? -260 : 0) : 0,
        width: isMobile ? 256 : (collapsed ? 72 : 256)
      }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className={`fixed left-0 top-0 h-full flex flex-col ${isMobile ? 'z-50' : 'z-40'}`}
      style={{
        background: 'linear-gradient(180deg, rgba(15,15,26,0.98) 0%, rgba(20,20,38,0.98) 100%)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        backdropFilter: 'blur(20px)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/5">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center flex-shrink-0 glow-primary">
          <FiZap className="text-white text-lg" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              <p className="font-bold text-sm gradient-text leading-tight">{t('app_title')}</p>
              <p className="text-xs text-white/40">{t('app_subtitle')}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* User chip */}
      <div className="px-3 py-3 border-b border-white/5">
        <div className={`flex items-center gap-2.5 rounded-xl p-2 ${collapsed ? 'justify-center' : ''}`}
          style={{ background: 'rgba(255,255,255,0.04)' }}>
          <img
            src={user?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=6366f1&color=fff&size=80`}
            className="w-8 h-8 rounded-lg object-cover flex-shrink-0"
            alt={user?.name}
          />
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="overflow-hidden"
              >
                <p className="text-xs font-semibold text-white/90 truncate max-w-[130px]">{user?.name}</p>
                <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${roleColors[user?.role]} ${roleBgs[user?.role]}`}>
                  {user?.role}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {filteredNav.map((item) => {
          const translationKey = labelKeys[item.label] || item.label.toLowerCase()
          const displayLabel = t(translationKey)
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''} ${collapsed && !isMobile ? 'justify-center' : ''}`
              }
              title={collapsed && !isMobile ? displayLabel : undefined}
              onClick={() => isMobile && setCollapsed(true)}
            >
              <item.icon className="text-base flex-shrink-0" />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="text-sm"
                  >
                    {displayLabel}
                  </motion.span>
                )}
              </AnimatePresence>
            </NavLink>
          )
        })}
      </nav>

      {/* Bottom actions */}
      <div className="px-3 py-3 border-t border-white/5 space-y-1">
        <button
          onClick={handleLogout}
          className={`sidebar-link w-full text-left hover:text-rose-400 ${collapsed ? 'justify-center' : ''}`}
        >
          <FiLogOut className="flex-shrink-0" />
          <AnimatePresence>
            {!collapsed && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {t('logout')}
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Collapse toggle (desktop only) */}
      {!isMobile && (
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full flex items-center justify-center
            bg-indigo-600 hover:bg-indigo-500 text-white text-xs transition-all z-50 shadow-lg"
        >
          {collapsed ? <FiChevronRight /> : <FiChevronLeft />}
        </button>
      )}
    </motion.aside>
  )
}
