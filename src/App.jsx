import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import AppLayout from '@/components/layout/AppLayout'
import Login from '@/pages/auth/Login'
import Register from '@/pages/auth/Register'
import Dashboard from '@/pages/Dashboard'
import Books from '@/pages/Books'
import Categories from '@/pages/Categories'
import BorrowedBooks from '@/pages/BorrowedBooks'
import Reservations from '@/pages/Reservations'
import DigitalLibrary from '@/pages/DigitalLibrary'
import Analytics from '@/pages/Analytics'
import UserManagement from '@/pages/UserManagement'
import Profile from '@/pages/Profile'
import Settings from '@/pages/Settings'
import Notifications from '@/pages/Notifications'
import { FiLoader, FiShield } from 'react-icons/fi'
import { motion } from 'framer-motion'

// Wrapper for checking if user is authenticated
function ProtectedRoute({ children, allowedRoles }) {
  const { user, initialized, isAdmin, isLibrarian } = useAuth()

  if (!initialized) {
    return (
      <div className="min-h-screen animated-bg flex flex-col items-center justify-center space-y-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
          className="w-12 h-12 rounded-full border-t-2 border-r-2 border-indigo-500 flex items-center justify-center"
        >
          <FiLoader className="text-indigo-400 text-xl" />
        </motion.div>
        <p className="text-white/40 text-xs font-semibold uppercase tracking-wider animate-pulse">
          Initializing Connection...
        </p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles) {
    const hasRole = allowedRoles.includes(user.role)
    if (!hasRole) {
      return (
        <AppLayout>
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mb-4 animate-bounce">
              <FiShield className="text-3xl" />
            </div>
            <h2 className="text-white font-bold text-lg">Access Denied</h2>
            <p className="text-white/40 text-sm mt-1 max-w-sm">
              Your account role ({user.role}) does not possess authorizations to view this administrative page.
            </p>
          </div>
        </AppLayout>
      )
    }
  }

  return <AppLayout>{children}</AppLayout>
}

// Redirect already logged-in users away from Login/Register
function GuestRoute({ children }) {
  const { user, initialized } = useAuth()

  if (!initialized) {
    return (
      <div className="min-h-screen animated-bg flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
          <FiLoader className="text-indigo-400 text-2xl" />
        </motion.div>
      </div>
    )
  }

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

export default function App() {
  return (
    <Routes>
      {/* Guest Routes */}
      <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

      {/* Authenticated Routes wrapped in AppLayout */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/books" element={<ProtectedRoute><Books /></ProtectedRoute>} />
      <Route path="/categories" element={<ProtectedRoute><Categories /></ProtectedRoute>} />
      <Route path="/borrowed" element={<ProtectedRoute><BorrowedBooks /></ProtectedRoute>} />
      <Route path="/reservations" element={<ProtectedRoute><Reservations /></ProtectedRoute>} />
      <Route path="/digital" element={<ProtectedRoute><DigitalLibrary /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />

      {/* Admin / Librarian Guards */}
      <Route path="/analytics" element={<ProtectedRoute allowedRoles={['admin', 'librarian']}><Analytics /></ProtectedRoute>} />
      <Route path="/users" element={<ProtectedRoute allowedRoles={['admin']}><UserManagement /></ProtectedRoute>} />

      {/* Default redirect fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
