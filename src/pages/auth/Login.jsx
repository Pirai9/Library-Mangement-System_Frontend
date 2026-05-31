import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'
import {
  FiMail, FiLock, FiEye, FiEyeOff, FiBookOpen,
  FiUsers, FiTrendingUp, FiAward, FiArrowRight,
  FiLoader, FiCheckSquare, FiSquare, FiInfo,
} from 'react-icons/fi'

// ─── Floating particle ───────────────────────────────────────────────────────
function Particle({ x, y, size, delay, duration }) {
  return (
    <motion.div
      className="absolute rounded-full pointer-events-none"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        width: size,
        height: size,
        background: 'radial-gradient(circle, rgba(99,102,241,0.6) 0%, rgba(139,92,246,0.2) 100%)',
        filter: 'blur(1px)',
      }}
      animate={{
        y: [0, -30, 0],
        opacity: [0.3, 0.7, 0.3],
        scale: [1, 1.2, 1],
      }}
      transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
    />
  )
}

// ─── Left panel library stats ────────────────────────────────────────────────
const STATS = [
  { icon: FiBookOpen, label: 'Books in Collection', value: '50,000+', color: 'text-indigo-400' },
  { icon: FiUsers, label: 'Active Members', value: '12,400+', color: 'text-violet-400' },
  { icon: FiTrendingUp, label: 'Books Borrowed Today', value: '348', color: 'text-emerald-400' },
  { icon: FiAward, label: 'Years of Excellence', value: '25+', color: 'text-amber-400' },
]

const QUOTES = [
  { text: 'A reader lives a thousand lives before he dies.', author: 'George R.R. Martin' },
  { text: 'Not all those who wander are lost.', author: 'J.R.R. Tolkien' },
  { text: 'It is our choices that show what we truly are.', author: 'J.K. Rowling' },
]

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: Math.random() * 6 + 3,
  delay: Math.random() * 4,
  duration: Math.random() * 4 + 4,
}))

export default function Login() {
  const { login, loading, isAdmin, isLibrarian, isStudent, user } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [remember, setRemember] = useState(false)
  const [errors, setErrors] = useState({})
  const [quoteIdx, setQuoteIdx] = useState(0)
  const [showDemo, setShowDemo] = useState(false)

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      if (user.role === 'admin' || user.role === 'librarian') navigate('/dashboard', { replace: true })
      else navigate('/dashboard', { replace: true })
    }
  }, [user, navigate])

  // Rotate quotes
  useEffect(() => {
    const t = setInterval(() => setQuoteIdx(i => (i + 1) % QUOTES.length), 5000)
    return () => clearInterval(t)
  }, [])

  const validate = () => {
    const e = {}
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email address'
    if (!form.password) e.password = 'Password is required'
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    const payload = { email: form.email, password: form.password }
    if (remember) localStorage.setItem('remembered_email', form.email)
    else localStorage.removeItem('remembered_email')

    const result = await login(payload)
    if (result.success) {
      toast.success(`Welcome back, ${result.user.name}! 🎉`)
      const role = result.user.role
      navigate(role === 'admin' || role === 'librarian' ? '/dashboard' : '/dashboard', { replace: true })
    } else {
      toast.error(result.message || 'Login failed')
      if (result.errors) setErrors(result.errors)
    }
  }

  const fillDemo = (email, pass) => {
    setForm({ email, password: pass })
    setShowDemo(false)
    toast('Demo credentials filled!', { icon: '🔑' })
  }

  // Pre-fill remembered email
  useEffect(() => {
    const saved = localStorage.getItem('remembered_email')
    if (saved) { setForm(f => ({ ...f, email: saved })); setRemember(true) }
  }, [])

  return (
    <div className="min-h-screen animated-bg flex items-center justify-center relative overflow-hidden">
      {/* Particles */}
      {PARTICLES.map(p => <Particle key={p.id} {...p} />)}

      {/* Ambient glow orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)' }} />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.10) 0%, transparent 70%)' }} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-5xl mx-4 rounded-3xl overflow-hidden shadow-2xl"
        style={{
          background: 'linear-gradient(135deg, rgba(20,20,38,0.97) 0%, rgba(15,15,26,0.97) 100%)',
          border: '1px solid rgba(99,102,241,0.2)',
          boxShadow: '0 30px 100px rgba(0,0,0,0.6), 0 0 0 1px rgba(99,102,241,0.1)',
        }}
      >
        <div className="flex min-h-[600px]">

          {/* ── LEFT PANEL ──────────────────────────────────────────── */}
          <div className="hidden lg:flex flex-col justify-between w-[52%] relative overflow-hidden p-10"
            style={{
              background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(139,92,246,0.08) 50%, rgba(15,15,26,0.5) 100%)',
              borderRight: '1px solid rgba(99,102,241,0.15)',
            }}>
            {/* Decorative circles */}
            <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full border border-indigo-500/10" />
            <div className="absolute -top-10 -left-10 w-48 h-48 rounded-full border border-violet-500/10" />
            <div className="absolute -bottom-20 -right-20 w-72 h-72 rounded-full border border-indigo-500/08" />

            {/* Logo */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex items-center gap-3"
            >
              <div className="w-11 h-11 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 8px 24px rgba(99,102,241,0.4)' }}>
                <FiBookOpen className="text-white text-xl" />
              </div>
              <div>
                <h1 className="text-white font-bold text-lg leading-none">PMV Library</h1>
                <p className="text-indigo-400 text-xs font-medium">Management System</p>
              </div>
            </motion.div>

            {/* Quote rotator */}
            <div className="flex-1 flex items-center justify-center py-10">
              <div className="max-w-xs">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={quoteIdx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.5 }}
                    className="text-center"
                  >
                    <div className="text-5xl text-indigo-400/40 font-serif leading-none mb-4">"</div>
                    <p className="text-white/80 text-base italic leading-relaxed font-light">
                      {QUOTES[quoteIdx].text}
                    </p>
                    <p className="text-indigo-400 text-sm font-medium mt-4">
                      — {QUOTES[quoteIdx].author}
                    </p>
                  </motion.div>
                </AnimatePresence>
                {/* Dots */}
                <div className="flex justify-center gap-2 mt-6">
                  {QUOTES.map((_, i) => (
                    <button key={i} onClick={() => setQuoteIdx(i)}
                      className={`rounded-full transition-all duration-300 ${i === quoteIdx ? 'w-6 h-1.5 bg-indigo-500' : 'w-1.5 h-1.5 bg-white/20'}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Stats grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="grid grid-cols-2 gap-3"
            >
              {STATS.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className="rounded-xl p-3"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
                >
                  <s.icon className={`${s.color} text-base mb-1.5`} />
                  <p className="text-white font-bold text-lg leading-none">{s.value}</p>
                  <p className="text-white/40 text-[11px] mt-0.5 leading-tight">{s.label}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* ── RIGHT PANEL — LOGIN FORM ─────────────────────────────── */}
          <div className="flex-1 flex items-center justify-center p-8 lg:p-12">
            <div className="w-full max-w-sm">

              {/* Mobile logo */}
              <div className="flex items-center gap-2 mb-8 lg:hidden">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
                  <FiBookOpen className="text-white text-lg" />
                </div>
                <span className="text-white font-bold text-base">PMV Library Management System</span>
              </div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                <h2 className="text-2xl font-bold text-white mb-1">Welcome back</h2>
                <p className="text-white/40 text-sm mb-8">Sign in to access your library account</p>

                <form onSubmit={handleSubmit} className="space-y-5" noValidate>

                  {/* Email */}
                  <div>
                    <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase tracking-wider">
                      Email address
                    </label>
                    <div className="relative">
                      <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm pointer-events-none" />
                      <input
                        type="email"
                        name="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="admin@library.com"
                        className={`input-dark pl-10 transition-all ${errors.email ? 'border-rose-500/60 focus:border-rose-500' : ''}`}
                      />
                    </div>
                    <AnimatePresence>
                      {errors.email && (
                        <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                          className="text-rose-400 text-xs mt-1.5">
                          {errors.email}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase tracking-wider">
                      Password
                    </label>
                    <div className="relative">
                      <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm pointer-events-none" />
                      <input
                        type={showPass ? 'text' : 'password'}
                        name="password"
                        autoComplete="current-password"
                        value={form.password}
                        onChange={handleChange}
                        placeholder="••••••••"
                        className={`input-dark pl-10 pr-11 transition-all ${errors.password ? 'border-rose-500/60 focus:border-rose-500' : ''}`}
                      />
                      <button type="button" onClick={() => setShowPass(v => !v)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors">
                        {showPass ? <FiEyeOff className="text-sm" /> : <FiEye className="text-sm" />}
                      </button>
                    </div>
                    <AnimatePresence>
                      {errors.password && (
                        <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                          className="text-rose-400 text-xs mt-1.5">
                          {errors.password}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Remember me + Forgot */}
                  <div className="flex items-center justify-between">
                    <button type="button" onClick={() => setRemember(v => !v)}
                      className="flex items-center gap-2 text-white/50 hover:text-white/80 transition-colors text-sm select-none">
                      {remember
                        ? <FiCheckSquare className="text-indigo-400 text-base" />
                        : <FiSquare className="text-base" />}
                      Remember me
                    </button>
                    <Link to="/forgot-password"
                      className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors font-medium">
                      Forgot password?
                    </Link>
                  </div>

                  {/* Submit */}
                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={{ scale: loading ? 1 : 1.02 }}
                    whileTap={{ scale: loading ? 1 : 0.98 }}
                    className="btn-primary w-full justify-center py-3 text-sm font-semibold relative overflow-hidden"
                    style={{ borderRadius: '12px' }}
                  >
                    {loading ? (
                      <>
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                          <FiLoader className="text-base" />
                        </motion.div>
                        Signing in…
                      </>
                    ) : (
                      <>
                        Sign In
                        <FiArrowRight className="text-base" />
                      </>
                    )}
                  </motion.button>
                </form>

                {/* Demo credentials */}
                <div className="mt-5">
                  <button type="button" onClick={() => setShowDemo(v => !v)}
                    className="w-full flex items-center justify-center gap-2 text-xs text-white/40 hover:text-white/60 transition-colors py-2">
                    <FiInfo className="text-sm" />
                    Demo credentials
                    <motion.span animate={{ rotate: showDemo ? 180 : 0 }} className="inline-block">▾</motion.span>
                  </button>

                  <AnimatePresence>
                    {showDemo && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="rounded-xl p-4 space-y-2 mt-2"
                          style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}>
                          {[
                            { role: 'Admin', email: 'admin@library.com', pass: 'password' },
                            { role: 'Librarian', email: 'librarian@library.com', pass: 'password' },
                            { role: 'Student', email: 'alex@student.com', pass: 'password' },
                          ].map(d => (
                            <button key={d.role} type="button" onClick={() => fillDemo(d.email, d.pass)}
                              className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors text-left group">
                              <div>
                                <span className="text-indigo-400 text-xs font-semibold">{d.role}</span>
                                <p className="text-white/50 text-xs font-mono">{d.email}</p>
                              </div>
                              <span className="text-white/20 text-xs group-hover:text-indigo-400 transition-colors">Use →</span>
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Register link */}
                <p className="text-center text-sm text-white/40 mt-6">
                  Don&apos;t have an account?{' '}
                  <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">
                    Register now
                  </Link>
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
