import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/context/AuthContext'
import { useTheme } from '@/context/ThemeContext'
import { useLanguage } from '@/context/LanguageContext'
import { booksApi, notificationsApi } from '@/api/axios'
import { useQuery } from '@tanstack/react-query'
import {
  FiSearch, FiBell, FiSun, FiMoon, FiX,
  FiBook, FiMenu, FiChevronRight
} from 'react-icons/fi'
import { format } from 'date-fns'

export default function Navbar({ onMenuToggle }) {
  const { user } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searchOpen, setSearchOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const searchRef = useRef(null)
  const notifRef = useRef(null)

  // Notifications
  const { data: notifData, refetch: refetchNotifs } = useQuery({
    queryKey: ['notifications-count'],
    queryFn: () => notificationsApi.unreadCount().then(r => r.data),
    refetchInterval: 30000,
  })

  const { data: notifsData } = useQuery({
    queryKey: ['notifications-recent'],
    queryFn: () => notificationsApi.getAll({ per_page: 5 }).then(r => r.data),
    enabled: notifOpen,
  })

  // Search
  useEffect(() => {
    if (search.length < 2) { setSearchResults([]); return }
    const timer = setTimeout(async () => {
      try {
        const res = await booksApi.search(search)
        setSearchResults(res.data.data || [])
        setSearchOpen(true)
      } catch {}
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  // Click outside
  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target) && document.body.contains(e.target)) setSearchOpen(false)
      if (notifRef.current && !notifRef.current.contains(e.target) && document.body.contains(e.target)) setNotifOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleMarkAllRead = async () => {
    await notificationsApi.markAllRead()
    refetchNotifs()
  }

  const unreadCount = notifData?.count || 0

  return (
    <header className="h-16 flex items-center justify-between px-6 gap-4"
      style={{
        background: 'rgba(15,15,26,0.9)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>

      {/* Left: Mobile menu + Search */}
      <div className="flex items-center gap-3 flex-1">
        <button onClick={onMenuToggle} className="md:hidden text-white/60 hover:text-white transition-colors">
          <FiMenu className="text-xl" />
        </button>

        {/* Search box */}
        <div ref={searchRef} className="relative flex-1 max-w-md">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm" />
            <input
              className="input-dark pl-9 pr-4 py-2 text-sm h-9"
              placeholder={t('search_placeholder')}
              value={search}
              onChange={e => setSearch(e.target.value)}
              onFocus={() => searchResults.length > 0 && setSearchOpen(true)}
            />
            {search && (
              <button onClick={() => { setSearch(''); setSearchResults([]) }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                <FiX className="text-sm" />
              </button>
            )}
          </div>

          {/* Search Dropdown */}
          <AnimatePresence>
            {searchOpen && searchResults.length > 0 && (
              <motion.div
                onMouseDown={(e) => e.stopPropagation()}
                initial={{ opacity: 0, y: -10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.97 }}
                className="absolute top-full mt-2 w-full rounded-xl shadow-2xl z-50 overflow-hidden"
                style={{
                  background: 'rgba(15,15,26,0.98)',
                  border: '1px solid rgba(99,102,241,0.3)',
                  backdropFilter: 'blur(20px)',
                }}
              >
                {searchResults.map(book => (
                  <button key={book.id}
                    onClick={() => { navigate(`/books?id=${book.id}`); setSearchOpen(false); setSearch('') }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left">
                    <div className="w-8 h-10 rounded-md bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                      {book.cover_image_url
                        ? <img src={book.cover_image_url} alt="" className="w-full h-full object-cover rounded-md" />
                        : <FiBook className="text-indigo-400 text-sm" />
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white/90 truncate">{book.title}</p>
                      <p className="text-xs text-white/40 truncate">{book.author}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${book.available_quantity > 0
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-rose-500/20 text-rose-400'}`}>
                      {book.available_quantity > 0 ? 'Available' : 'Unavailable'}
                    </span>
                  </button>
                ))}
                <div className="px-4 py-2 border-t border-white/5">
                  <button onClick={() => { navigate('/books?search=' + search); setSearchOpen(false) }}
                    className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                    {t('view_all_results')} <FiChevronRight />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Right: Theme + Notifications + Avatar */}
      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <button onClick={toggleTheme}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 transition-all">
          {isDark ? <FiSun className="text-amber-400" /> : <FiMoon className="text-indigo-400" />}
        </button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button onClick={() => setNotifOpen(!notifOpen)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 transition-all relative">
            <FiBell />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-rose-500 rounded-full text-[9px] font-bold flex items-center justify-center text-white pulse-dot">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                onMouseDown={(e) => e.stopPropagation()}
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="absolute right-0 top-full mt-2 w-80 rounded-xl shadow-2xl z-50 overflow-hidden"
                style={{
                  background: 'rgba(15,15,26,0.98)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  backdropFilter: 'blur(20px)',
                }}>
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
                  <p className="text-sm font-semibold text-white">{t('notifications')}</p>
                  {unreadCount > 0 && (
                    <button onClick={handleMarkAllRead} className="text-xs text-indigo-400 hover:text-indigo-300">
                      {t('mark_all_read')}
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {(notifsData?.data?.data || []).length === 0 ? (
                    <div className="px-4 py-6 text-center text-white/30 text-sm">{t('no_notifications')}</div>
                  ) : (
                    (notifsData?.data?.data || []).map(notif => (
                      <div key={notif.id}
                        className={`px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors ${!notif.is_read ? 'border-l-2 border-l-indigo-500' : ''}`}>
                        <p className="text-xs font-semibold text-white/90">{notif.title}</p>
                        <p className="text-xs text-white/40 mt-0.5 line-clamp-2">{notif.message}</p>
                        <p className="text-[10px] text-white/20 mt-1">
                          {format(new Date(notif.created_at), 'MMM d, h:mm a')}
                        </p>
                      </div>
                    ))
                  )}
                </div>
                <div className="px-4 py-2 border-t border-white/5">
                  <button onClick={() => { navigate('/notifications'); setNotifOpen(false) }}
                    className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                    {t('view_all_notifications')} <FiChevronRight />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Avatar */}
        <button onClick={() => navigate('/profile')}
          className="w-8 h-8 rounded-lg overflow-hidden border border-white/10 hover:border-indigo-500/50 transition-all">
          <img
            src={user?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=6366f1&color=fff&size=80`}
            alt={user?.name}
            className="w-full h-full object-cover"
          />
        </button>
      </div>
    </header>
  )
}
