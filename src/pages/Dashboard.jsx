import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '@/context/AuthContext'
import { useLanguage } from '@/context/LanguageContext'
import { analyticsApi, booksApi } from '@/api/axios'
import StatCard from '@/components/ui/StatCard'
import BookCard from '@/components/ui/BookCard'
import {
  FiBook, FiBookOpen, FiBookmark, FiClock, FiUsers,
  FiTrendingUp, FiActivity, FiArrowRight, FiBriefcase, FiZap
} from 'react-icons/fi'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts'

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { t } = useLanguage()

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const res = await analyticsApi.dashboard()
      return res.data?.data
    }
  })

  const { data: popularBooks } = useQuery({
    queryKey: ['popular-books'],
    queryFn: async () => {
      const res = await booksApi.popular()
      return res.data?.data
    }
  })

  const { data: monthlyData } = useQuery({
    queryKey: ['monthly-borrowings'],
    queryFn: async () => {
      const res = await analyticsApi.monthlyBorrowings()
      return res.data?.data?.map(item => ({
        month: item.month,
        count: item.borrowed
      })) || []
    }
  })

  // Safe destructuring with defaults
  const stats = {
    total_books: dashboardData?.stats?.total_books ?? 0,
    available_books: dashboardData?.stats?.available_books ?? 0,
    borrowed_books: dashboardData?.stats?.borrowed_books ?? 0,
    overdue_books: dashboardData?.stats?.overdue_books ?? 0,
    active_students: dashboardData?.stats?.total_students ?? 0,
    pending_reservations: dashboardData?.stats?.total_reservations ?? 0
  }

  const chartData = monthlyData || []

  const pieData = dashboardData?.category_stats?.map(item => ({
    name: item.name,
    value: item.book_count,
    color: item.color
  })) || []

  const recentActivity = dashboardData?.recent_activity?.map(activity => ({
    ...activity,
    user_name: activity.user?.name || 'Unknown',
    book_title: activity.book?.title || 'Unknown',
    user_role: activity.user?.role || 'student',
    time: activity.borrowed_at ? new Date(activity.borrowed_at).toLocaleDateString() : '—'
  })) || []

  // Greeting based on time of day
  const getGreeting = () => {
    const hrs = new Date().getHours()
    if (hrs < 12) return t('good_morning')
    if (hrs < 18) return t('good_afternoon')
    return t('good_evening')
  }

  // Quick Action Cards depending on user role
  const quickActions = [
    {
      title: 'Browse Library',
      desc: 'Explore the full book catalog',
      link: '/books',
      icon: FiBook,
      color: 'indigo',
      roles: ['student', 'librarian', 'admin']
    },
    {
      title: 'Active Borrows',
      desc: 'Check borrowed books & return dates',
      link: '/borrowed',
      icon: FiClock,
      color: 'emerald',
      roles: ['student', 'librarian', 'admin']
    },
    {
      title: 'Add New Book',
      desc: 'Register a new book in database',
      link: '/books',
      icon: FiBookOpen,
      color: 'violet',
      roles: ['librarian', 'admin']
    },
    {
      title: 'User Management',
      desc: 'Manage students and staff members',
      link: '/users',
      icon: FiUsers,
      color: 'amber',
      roles: ['admin']
    }
  ].filter(action => action.roles.includes(user?.role))

  // AI rule-based smart recommendations dynamically derived from DB
  const aiRecommendations = []
  if (popularBooks && popularBooks.length > 0) {
    aiRecommendations.push({
      title: 'Popular Recommendation',
      text: `Based on library reading trends, we suggest checking out "${popularBooks[0].title}" by ${popularBooks[0].author}.`
    })
  }
  if (stats.overdue_books > 0) {
    aiRecommendations.push({
      title: 'Alert: Overdue Books',
      text: `You have ${stats.overdue_books} overdue book(s) in the system. Please return them as soon as possible to avoid late fines.`
    })
  } else {
    aiRecommendations.push({
      title: 'Reading Timeline Status',
      text: 'No immediate overdue books are registered in the system. Keep up the great timeline maintenance!'
    })
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl p-6 relative overflow-hidden flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        style={{
          background: 'linear-gradient(135deg, rgba(99,102,241,0.18) 0%, rgba(139,92,246,0.12) 100%)',
          border: '1px solid rgba(99,102,241,0.25)',
          boxShadow: '0 8px 32px rgba(99,102,241,0.05)'
        }}
      >
        <div>
          <h2 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
            {getGreeting()}, {user?.name}! <span className="animate-bounce">👋</span>
          </h2>
          <p className="text-white/50 text-sm">
            {t('dashboard_greeting_sub')}{' '}
            <span className="text-indigo-400 font-semibold capitalize">{user?.role}</span>.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/profile" className="btn-secondary text-xs font-semibold py-2 px-4 rounded-xl">
            {t('my_profile')}
          </Link>
          <button onClick={() => navigate('/books')} className="btn-primary text-xs font-semibold py-2 px-4 rounded-xl">
            {t('explore_books')} <FiArrowRight />
          </button>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title={t('total_books')}
          value={stats.total_books}
          icon={FiBook}
          color="indigo"
          loading={isLoading}
        />
        <StatCard
          title={t('available')}
          value={stats.available_books}
          icon={FiBookOpen}
          color="emerald"
          loading={isLoading}
        />
        <StatCard
          title={t('borrowed')}
          value={stats.borrowed_books}
          icon={FiBookmark}
          color="violet"
          loading={isLoading}
        />
        <StatCard
          title={t('overdue')}
          value={stats.overdue_books}
          icon={FiClock}
          color="rose"
          loading={isLoading}
        />
        <StatCard
          title={t('students')}
          value={stats.active_students}
          icon={FiUsers}
          color="amber"
          loading={isLoading}
        />
        <StatCard
          title={t('reservations')}
          value={stats.pending_reservations}
          icon={FiTrendingUp}
          color="cyan"
          loading={isLoading}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Borrowing Trends */}
        <div className="glass-card p-6 lg:col-span-2 flex flex-col justify-between min-h-[350px]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-white font-bold text-base">{t('borrowing_activity')}</h3>
              <p className="text-white/40 text-xs mt-0.5">{t('monthly_breakdown')}</p>
            </div>
            <span className="text-xs text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-2.5 py-1 font-semibold">
              {t('live_data')}
            </span>
          </div>

          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="borrowColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.4)" fontSize={11} />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15,15,26,0.95)',
                    border: '1px solid rgba(99,102,241,0.2)',
                    borderRadius: '8px'
                  }}
                  labelStyle={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px' }}
                  itemStyle={{ color: '#fff', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#borrowColor)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Distribution */}
        <div className="glass-card p-6 flex flex-col justify-between min-h-[350px]">
          <div>
            <h3 className="text-white font-bold text-base mb-1">{t('categories')}</h3>
            <p className="text-white/40 text-xs mb-4">{t('category_distribution_desc')}</p>
          </div>

          <div className="flex-1 flex items-center justify-center">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || '#6366f1'} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15,15,26,0.95)',
                    border: '1px solid rgba(99,102,241,0.2)',
                    borderRadius: '8px'
                  }}
                  itemStyle={{ color: '#fff', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-4">
            {pieData.slice(0, 4).map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-1.5 text-xs text-white/70">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color || '#6366f1' }} />
                <span className="truncate">{entry.name}</span>
                <span className="text-white/40 font-bold ml-auto">{entry.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Popular Books Carousel & Quick Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Popular Books */}
        <div className="glass-card p-6 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-white font-bold text-base">{t('popular_books')}</h3>
              <p className="text-white/40 text-xs mt-0.5">{t('recent_activity')}</p>
            </div>
            <Link to="/books" className="text-indigo-400 hover:text-indigo-300 text-xs font-semibold flex items-center gap-1">
              {t('view_all')} <FiArrowRight />
            </Link>
          </div>

          {popularBooks && popularBooks.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {popularBooks.slice(0, 4).map(book => (
                <BookCard
                  key={book.id}
                  book={book}
                  showActions={false}
                  onBorrow={() => navigate(`/books`)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 border border-white/5 rounded-xl bg-white/[0.01]">
              <FiBook className="text-white/20 text-3xl mb-2" />
              <p className="text-white/40 text-xs">{t('no_popular_books')}</p>
            </div>
          )}
        </div>

        {/* Right column: Quick Actions + AI Insights */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="glass-card p-6">
            <h3 className="text-white font-bold text-base mb-4">{t('quick_actions')}</h3>
            <div className="grid grid-cols-2 gap-3">
              {quickActions.map(action => (
                <Link
                  key={action.title}
                  to={action.link}
                  className="rounded-xl p-4 flex flex-col justify-between min-h-[110px] text-left hover:scale-[1.02] transition-all border group"
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    borderColor: 'rgba(255,255,255,0.06)'
                  }}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center bg-indigo-500/10 border border-indigo-500/20 group-hover:bg-indigo-600 transition-all`}>
                    <action.icon className="text-indigo-400 group-hover:text-white text-base" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-xs group-hover:text-indigo-400 transition-colors mt-2">{action.title}</h4>
                    <p className="text-[10px] text-white/30 leading-snug mt-0.5">{action.desc}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* AI Insights Widget */}
          <div className="glass-card p-6" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.05) 0%, rgba(139,92,246,0.03) 100%)' }}>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-r from-indigo-500 to-violet-500">
                <FiZap className="text-white text-sm" />
              </div>
              <div>
                <h3 className="text-white font-bold text-sm">{t('ai_insights')}</h3>
                <span className="text-[10px] text-indigo-400 font-medium">{t('assistant_recommendations')}</span>
              </div>
            </div>

            <div className="space-y-3">
              {aiRecommendations.map((rec, i) => (
                <div
                  key={i}
                  className="rounded-xl p-3 border border-indigo-500/10 text-xs"
                  style={{ background: 'rgba(99,102,241,0.03)' }}
                >
                  <p className="text-indigo-300 font-bold mb-1 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" /> {rec.title}
                  </p>
                  <p className="text-white/60 leading-relaxed font-light">{rec.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Feed */}
      {user?.role !== 'student' && (
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FiActivity className="text-indigo-400 text-lg" />
              <h3 className="text-white font-bold text-base">{t('recent_library_activity')}</h3>
            </div>
            <span className="text-white/40 text-xs">{t('latest_log_updates')}</span>
          </div>

          {recentActivity && recentActivity.length > 0 ? (
            <div className="space-y-3">
              {recentActivity.map((activity, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 rounded-xl border border-white/5 bg-white/[0.01]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                      <FiBriefcase className="text-white/50 text-sm" />
                    </div>
                    <div>
                      <p className="text-white text-xs font-semibold">
                        <span className="text-indigo-400">{activity.user_name}</span> borrowed{' '}
                        <span className="text-violet-400 font-medium">"{activity.book_title}"</span>
                      </p>
                      <p className="text-[10px] text-white/30 mt-0.5">Role: {activity.user_role}</p>
                    </div>
                  </div>
                  <span className="text-[10px] text-white/40 font-mono">{activity.time}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 border border-dashed border-white/10 rounded-xl">
              <p className="text-white/30 text-xs">{t('no_recent_borrowings')}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
