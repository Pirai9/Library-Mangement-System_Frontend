import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'
import {
  FiBookOpen, FiUser, FiMail, FiPhone, FiLock, FiEye, FiEyeOff,
  FiArrowRight, FiArrowLeft, FiLoader, FiBook, FiAward,
  FiHash, FiCheckCircle, FiGrid,
} from 'react-icons/fi'

// ─── Step indicator ───────────────────────────────────────────────────────────
function StepBar({ current, total }) {
  const steps = [
    { label: 'Personal Info', icon: FiUser },
    { label: 'Select Role', icon: FiGrid },
    { label: 'Additional Info', icon: FiAward },
  ]
  return (
    <div className="flex items-center justify-between mb-8 relative">
      {/* Track line */}
      <div className="absolute top-5 left-0 right-0 h-0.5 bg-white/10 z-0" />
      <motion.div
        className="absolute top-5 left-0 h-0.5 bg-gradient-to-r from-indigo-500 to-violet-500 z-0"
        initial={{ width: '0%' }}
        animate={{ width: `${((current - 1) / (total - 1)) * 100}%` }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
      />
      {steps.map((s, i) => {
        const n = i + 1
        const done = n < current
        const active = n === current
        return (
          <div key={n} className="flex flex-col items-center z-10 relative">
            <motion.div
              animate={{
                background: done || active
                  ? 'linear-gradient(135deg,#6366f1,#8b5cf6)'
                  : 'rgba(255,255,255,0.06)',
                borderColor: done || active ? 'transparent' : 'rgba(255,255,255,0.12)',
                scale: active ? 1.15 : 1,
              }}
              transition={{ duration: 0.3 }}
              className="w-10 h-10 rounded-full flex items-center justify-center border"
              style={{ boxShadow: active ? '0 0 20px rgba(99,102,241,0.5)' : 'none' }}
            >
              {done
                ? <FiCheckCircle className="text-white text-base" />
                : <s.icon className={`text-base ${active ? 'text-white' : 'text-white/30'}`} />}
            </motion.div>
            <span className={`text-[11px] font-medium mt-2 whitespace-nowrap ${active ? 'text-indigo-400' : done ? 'text-white/60' : 'text-white/25'}`}>
              {s.label}
            </span>
          </div>
        )
      })}
    </div>
  )
}

// ─── Role card ────────────────────────────────────────────────────────────────
function RoleCard({ role, icon: Icon, title, desc, selected, onSelect }) {
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.03, y: -4 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => onSelect(role)}
      className="relative p-6 rounded-2xl text-left transition-all duration-300 border"
      style={{
        background: selected
          ? 'linear-gradient(135deg, rgba(99,102,241,0.2) 0%, rgba(139,92,246,0.12) 100%)'
          : 'rgba(255,255,255,0.04)',
        borderColor: selected ? 'rgba(99,102,241,0.5)' : 'rgba(255,255,255,0.08)',
        boxShadow: selected ? '0 8px 32px rgba(99,102,241,0.2)' : 'none',
      }}
    >
      {selected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-3 right-3 w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center"
        >
          <FiCheckCircle className="text-white text-xs" />
        </motion.div>
      )}
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
        style={{
          background: selected
            ? 'linear-gradient(135deg,#6366f1,#8b5cf6)'
            : 'rgba(99,102,241,0.1)',
          boxShadow: selected ? '0 6px 20px rgba(99,102,241,0.4)' : 'none',
        }}>
        <Icon className={`text-2xl ${selected ? 'text-white' : 'text-indigo-400'}`} />
      </div>
      <h3 className={`font-bold text-base mb-1 ${selected ? 'text-white' : 'text-white/70'}`}>{title}</h3>
      <p className="text-white/40 text-sm leading-relaxed">{desc}</p>
    </motion.button>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function Register() {
  const { register, loading } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [showPass, setShowPass] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState({})
  const [direction, setDirection] = useState(1) // 1 = forward, -1 = back

  const [form, setForm] = useState({
    name: '',
    email: '',
    role: '',
    student_id: '',
    department: '',
    phone: '',
    password: '',
    password_confirmation: '',
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const validateStep = (n) => {
    const e = {}
    if (n === 1) {
      if (!form.name.trim()) e.name = 'Full name is required'
      else if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters'
      if (!form.email.trim()) e.email = 'Email is required'
      else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email address'
    }
    if (n === 2) {
      if (!form.role) e.role = 'Please select a role'
    }
    if (n === 3) {
      if (!form.password) e.password = 'Password is required'
      else if (form.password.length < 8) e.password = 'Password must be at least 8 characters'
      if (form.password !== form.password_confirmation)
        e.password_confirmation = 'Passwords do not match'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const next = () => {
    if (!validateStep(step)) return
    setDirection(1)
    setStep(s => s + 1)
  }

  const back = () => {
    setDirection(-1)
    setStep(s => s - 1)
    setErrors({})
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateStep(3)) return

    const payload = {
      name: form.name,
      email: form.email,
      role: form.role,
      password: form.password,
      password_confirmation: form.password_confirmation,
      ...(form.student_id && { student_id: form.student_id }),
      ...(form.department && { department: form.department }),
      ...(form.phone && { phone: form.phone }),
    }

    const result = await register(payload)
    if (result.success) {
      toast.success('Account created! Welcome to PMV Library Management System 🎉')
      navigate('/dashboard', { replace: true })
    } else {
      toast.error(result.message || 'Registration failed')
      if (result.errors) setErrors(result.errors)
    }
  }

  const variants = {
    enter: (d) => ({ opacity: 0, x: d > 0 ? 60 : -60 }),
    center: { opacity: 1, x: 0 },
    exit: (d) => ({ opacity: 0, x: d > 0 ? -60 : 60 }),
  }

  return (
    <div className="min-h-screen animated-bg flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient glows */}
      <div className="absolute top-[-15%] right-[-10%] w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.10) 0%, transparent 70%)' }} />
      <div className="absolute bottom-[-15%] left-[-10%] w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)' }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-lg"
      >
        {/* Card */}
        <div className="rounded-3xl overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, rgba(20,20,38,0.98) 0%, rgba(15,15,26,0.98) 100%)',
            border: '1px solid rgba(99,102,241,0.18)',
            boxShadow: '0 30px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(99,102,241,0.08)',
          }}>

          {/* Header */}
          <div className="px-8 pt-8 pb-4"
            style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.1) 0%, transparent 100%)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', boxShadow: '0 6px 20px rgba(99,102,241,0.4)' }}>
                <FiBookOpen className="text-white text-lg" />
              </div>
              <div>
                <h1 className="text-white font-bold text-base leading-none">PMV Library Management System</h1>
                <p className="text-indigo-400 text-xs">Create your account</p>
              </div>
            </div>
            <StepBar current={step} total={3} />
          </div>

          {/* Step content */}
          <div className="px-8 py-7 min-h-[360px] relative overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={step}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.35, ease: 'easeInOut' }}
              >

                {/* ── STEP 1: Personal Info ─────────────────────────── */}
                {step === 1 && (
                  <div>
                    <h2 className="text-xl font-bold text-white mb-1">Personal Information</h2>
                    <p className="text-white/40 text-sm mb-6">Tell us a bit about yourself</p>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-white/60 uppercase tracking-wider mb-1.5">
                          Full Name
                        </label>
                        <div className="relative">
                          <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm pointer-events-none" />
                          <input
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="John Doe"
                            className={`input-dark pl-10 ${errors.name ? 'border-rose-500/60' : ''}`}
                          />
                        </div>
                        {errors.name && <p className="text-rose-400 text-xs mt-1.5">{errors.name}</p>}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-white/60 uppercase tracking-wider mb-1.5">
                          Email Address
                        </label>
                        <div className="relative">
                          <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm pointer-events-none" />
                          <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="john@example.com"
                            className={`input-dark pl-10 ${errors.email ? 'border-rose-500/60' : ''}`}
                          />
                        </div>
                        {errors.email && <p className="text-rose-400 text-xs mt-1.5">{errors.email}</p>}
                      </div>
                    </div>
                  </div>
                )}

                {/* ── STEP 2: Role Selection ────────────────────────── */}
                {step === 2 && (
                  <div>
                    <h2 className="text-xl font-bold text-white mb-1">Choose Your Role</h2>
                    <p className="text-white/40 text-sm mb-6">Select how you&apos;ll use PMV Library Management System</p>
                    <div className="grid grid-cols-2 gap-4">
                      <RoleCard
                        role="student"
                        icon={FiBook}
                        title="Student"
                        desc="Browse, borrow, and reserve books from our collection"
                        selected={form.role === 'student'}
                        onSelect={(r) => { setForm(f => ({ ...f, role: r })); setErrors(prev => ({ ...prev, role: '' })) }}
                      />
                      <RoleCard
                        role="librarian"
                        icon={FiAward}
                        title="Librarian"
                        desc="Manage books, borrowings, and library operations"
                        selected={form.role === 'librarian'}
                        onSelect={(r) => { setForm(f => ({ ...f, role: r })); setErrors(prev => ({ ...prev, role: '' })) }}
                      />
                    </div>
                    {errors.role && (
                      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="text-rose-400 text-xs mt-3 text-center">
                        {errors.role}
                      </motion.p>
                    )}
                    {form.role && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 p-3 rounded-xl text-center text-sm"
                        style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}
                      >
                        <span className="text-white/50">Selected: </span>
                        <span className="text-indigo-400 font-semibold capitalize">{form.role}</span>
                      </motion.div>
                    )}
                  </div>
                )}

                {/* ── STEP 3: Additional Info ───────────────────────── */}
                {step === 3 && (
                  <div>
                    <h2 className="text-xl font-bold text-white mb-1">Complete Your Profile</h2>
                    <p className="text-white/40 text-sm mb-6">A few more details to set up your account</p>
                    <div className="space-y-4">

                      {form.role === 'student' && (
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-white/60 uppercase tracking-wider mb-1.5">
                              Student ID
                            </label>
                            <div className="relative">
                              <FiHash className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-xs pointer-events-none" />
                              <input
                                type="text"
                                name="student_id"
                                value={form.student_id}
                                onChange={handleChange}
                                placeholder="STU2024001"
                                className="input-dark pl-9 text-sm"
                              />
                            </div>
                            {errors.student_id && <p className="text-rose-400 text-xs mt-1">{errors.student_id}</p>}
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-white/60 uppercase tracking-wider mb-1.5">
                              Department
                            </label>
                            <input
                              type="text"
                              name="department"
                              value={form.department}
                              onChange={handleChange}
                              placeholder="Computer Science"
                              className="input-dark text-sm"
                            />
                            {errors.department && <p className="text-rose-400 text-xs mt-1">{errors.department}</p>}
                          </div>
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-semibold text-white/60 uppercase tracking-wider mb-1.5">
                          Phone <span className="text-white/25 normal-case font-normal">(optional)</span>
                        </label>
                        <div className="relative">
                          <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm pointer-events-none" />
                          <input
                            type="tel"
                            name="phone"
                            value={form.phone}
                            onChange={handleChange}
                            placeholder="+1 234 567 8900"
                            className="input-dark pl-10"
                          />
                        </div>
                        {errors.phone && <p className="text-rose-400 text-xs mt-1">{errors.phone}</p>}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-white/60 uppercase tracking-wider mb-1.5">
                          Password
                        </label>
                        <div className="relative">
                          <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm pointer-events-none" />
                          <input
                            type={showPass ? 'text' : 'password'}
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            placeholder="Min. 8 characters"
                            className={`input-dark pl-10 pr-11 ${errors.password ? 'border-rose-500/60' : ''}`}
                          />
                          <button type="button" onClick={() => setShowPass(v => !v)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors">
                            {showPass ? <FiEyeOff className="text-sm" /> : <FiEye className="text-sm" />}
                          </button>
                        </div>
                        {/* Password strength */}
                        {form.password && (
                          <div className="flex gap-1 mt-2">
                            {[1, 2, 3, 4].map(lvl => {
                              const strength = form.password.length >= 8
                                ? (form.password.match(/[A-Z]/) ? 1 : 0) + (form.password.match(/[0-9]/) ? 1 : 0) + (form.password.match(/[^A-Za-z0-9]/) ? 1 : 0) + 1
                                : form.password.length >= 6 ? 2 : 1
                              return (
                                <div key={lvl} className="h-1 flex-1 rounded-full transition-all"
                                  style={{
                                    background: lvl <= strength
                                      ? strength <= 1 ? '#ef4444' : strength <= 2 ? '#f59e0b' : strength <= 3 ? '#34d399' : '#6366f1'
                                      : 'rgba(255,255,255,0.1)',
                                  }} />
                              )
                            })}
                          </div>
                        )}
                        {errors.password && <p className="text-rose-400 text-xs mt-1.5">{errors.password}</p>}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-white/60 uppercase tracking-wider mb-1.5">
                          Confirm Password
                        </label>
                        <div className="relative">
                          <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm pointer-events-none" />
                          <input
                            type={showConfirm ? 'text' : 'password'}
                            name="password_confirmation"
                            value={form.password_confirmation}
                            onChange={handleChange}
                            placeholder="Repeat password"
                            className={`input-dark pl-10 pr-11 ${errors.password_confirmation ? 'border-rose-500/60' : ''}`}
                          />
                          <button type="button" onClick={() => setShowConfirm(v => !v)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors">
                            {showConfirm ? <FiEyeOff className="text-sm" /> : <FiEye className="text-sm" />}
                          </button>
                        </div>
                        {errors.password_confirmation && (
                          <p className="text-rose-400 text-xs mt-1.5">{errors.password_confirmation}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer nav */}
          <div className="px-8 pb-8"
            style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="flex items-center justify-between pt-5">
              {step > 1 ? (
                <button type="button" onClick={back}
                  className="btn-secondary flex items-center gap-2 text-sm">
                  <FiArrowLeft className="text-sm" /> Back
                </button>
              ) : (
                <div />
              )}

              {step < 3 ? (
                <motion.button
                  type="button"
                  onClick={next}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-primary text-sm"
                >
                  Continue <FiArrowRight className="text-sm" />
                </motion.button>
              ) : (
                <motion.button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: loading ? 1 : 0.98 }}
                  className="btn-primary text-sm"
                >
                  {loading ? (
                    <>
                      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                        <FiLoader className="text-sm" />
                      </motion.div>
                      Creating…
                    </>
                  ) : (
                    <>
                      Create Account <FiCheckCircle className="text-sm" />
                    </>
                  )}
                </motion.button>
              )}
            </div>

            {step === 1 && (
              <p className="text-center text-sm text-white/40 mt-5">
                Already have an account?{' '}
                <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">
                  Sign in
                </Link>
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
