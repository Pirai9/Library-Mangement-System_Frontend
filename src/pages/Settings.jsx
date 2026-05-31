import { useState } from 'react'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import { useLanguage } from '@/context/LanguageContext'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'
import {
  FiSun, FiMoon, FiBell, FiShield, FiSliders, FiDatabase,
  FiHardDrive, FiCpu, FiGlobe, FiAlertCircle, FiSettings, FiCheck
} from 'react-icons/fi'

export default function Settings() {
  const { isDark, toggleTheme } = useTheme()
  const { user, isAdmin } = useAuth()
  const { language, setLanguage, t } = useLanguage()

  // Notification States
  const [notifyPrefs, setNotifyPrefs] = useState({
    borrowingAlerts: true,
    overdueWarnings: true,
    reservationsFulfilled: true,
    weeklyNewsletter: false
  })

  // System general stats (for Admin)
  const systemConfig = {
    appName: 'PMV Library Management System',
    version: '1.2.0-stable',
    serverStatus: 'Online',
    responseTime: '38ms',
    databaseType: 'MySQL 8.0',
    storageUsed: '64.2 MB / 10 GB',
    maxFinesRate: '$5.00/day'
  }

  const handleNotifyToggle = (key) => {
    setNotifyPrefs(prev => ({ ...prev, [key]: !prev[key] }))
    toast.success('Notification preferences updated locally!')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">{t('system_settings')}</h1>
        <p className="text-white/40 text-sm font-light">{t('settings_subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Visual Theme + Language + Notifications */}
        <div className="space-y-6 lg:col-span-2">
          {/* Visual Theme Settings */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-white font-bold text-base flex items-center gap-2">
              <FiSun className="text-indigo-400" /> {t('visual_theme')}
            </h3>
            <p className="text-white/40 text-xs font-light">{t('visual_theme_desc')}</p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              {/* Dark mode card */}
              <button
                onClick={() => !isDark && toggleTheme()}
                className={`p-4 rounded-2xl text-left border flex flex-col justify-between h-28 relative overflow-hidden transition-all duration-300
                  ${isDark
                    ? 'border-indigo-500/50 bg-gradient-to-br from-indigo-950/20 to-indigo-900/10'
                    : 'border-white/5 bg-white/[0.02] hover:bg-white/[0.04]'}`}
              >
                <FiMoon className={`text-xl ${isDark ? 'text-indigo-400' : 'text-white/30'}`} />
                <div>
                  <h4 className="text-white text-xs font-bold">{t('dark_dimension')}</h4>
                  <p className="text-white/40 text-[10px] mt-0.5 font-light">{t('dark_dimension_desc')}</p>
                </div>
                {isDark && (
                  <span className="absolute top-3 right-3 w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center">
                    <FiCheck className="text-white text-xs" />
                  </span>
                )}
              </button>

              {/* Light mode card */}
              <button
                onClick={() => isDark && toggleTheme()}
                className={`p-4 rounded-2xl text-left border flex flex-col justify-between h-28 relative overflow-hidden transition-all duration-300
                  ${!isDark
                    ? 'border-indigo-500/50 bg-indigo-500/10'
                    : 'border-white/5 bg-white/[0.02] hover:bg-white/[0.04]'}`}
              >
                <FiSun className={`text-xl ${!isDark ? 'text-indigo-400' : 'text-white/30'}`} />
                <div>
                  <h4 className="text-white text-xs font-bold">{t('classic_light')}</h4>
                  <p className="text-white/40 text-[10px] mt-0.5 font-light">{t('classic_light_desc')}</p>
                </div>
                {!isDark && (
                  <span className="absolute top-3 right-3 w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center">
                    <FiCheck className="text-white text-xs" />
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Language Settings */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-white font-bold text-base flex items-center gap-2">
              <FiGlobe className="text-indigo-400" /> {t('language')}
            </h3>
            <p className="text-white/40 text-xs font-light">{t('choose_language')}</p>

            <div className="grid grid-cols-3 gap-4 pt-2">
              {[
                { code: 'en', native: 'English', label: t('english'), icon: '🇬🇧' },
                { code: 'ta', native: 'தமிழ்', label: t('tamil'), icon: '🇱🇰' },
                { code: 'si', native: 'සිංහල', label: t('sinhala'), icon: '🇱🇰' }
              ].map(lang => (
                <button
                  key={lang.code}
                  onClick={() => {
                    setLanguage(lang.code)
                    toast.success(`${lang.native} selected!`)
                  }}
                  className={`p-4 rounded-2xl text-left border flex flex-col justify-between h-24 relative overflow-hidden transition-all duration-300
                    ${language === lang.code
                      ? 'border-indigo-500/50 bg-gradient-to-br from-indigo-950/20 to-indigo-900/10'
                      : 'border-white/5 bg-white/[0.02] hover:bg-white/[0.04]'}`}
                >
                  <span className="text-lg">{lang.icon}</span>
                  <div>
                    <h4 className="text-white text-xs font-bold">{lang.label}</h4>
                    <p className="text-white/40 text-[10px] mt-0.5 font-light">{lang.native}</p>
                  </div>
                  {language === lang.code && (
                    <span className="absolute top-3 right-3 w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center">
                      <FiCheck className="text-white text-xs" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Notifications config */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-white font-bold text-base flex items-center gap-2">
              <FiBell className="text-indigo-400" /> {t('notifications_alerts')}
            </h3>
            <p className="text-white/40 text-xs font-light">{t('notifications_desc')}</p>

            <div className="divide-y divide-white/[0.04] pt-2">
              {[
                { key: 'borrowingAlerts', label: t('borrow_confirm'), desc: t('borrow_confirm_desc') },
                { key: 'overdueWarnings', label: t('overdue_warnings'), desc: t('overdue_warnings_desc') },
                { key: 'reservationsFulfilled', label: t('reservation_releases'), desc: t('reservation_releases_desc') },
                { key: 'weeklyNewsletter', label: t('weekly_digest'), desc: t('weekly_digest_desc') },
              ].map(opt => (
                <div key={opt.key} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0">
                  <div>
                    <h4 className="text-white font-semibold text-xs">{opt.label}</h4>
                    <p className="text-[10px] text-white/30 font-light mt-0.5">{opt.desc}</p>
                  </div>
                  <button
                    onClick={() => handleNotifyToggle(opt.key)}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors relative cursor-pointer
                      ${notifyPrefs[opt.key] ? 'bg-indigo-600' : 'bg-white/10'}`}
                  >
                    <motion.div
                      layout
                      className="w-5 h-5 rounded-full bg-white shadow"
                      animate={{ x: notifyPrefs[opt.key] ? 20 : 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: System Diagnostics / Policies */}
        <div className="space-y-6">
          {/* Library Policies */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-white font-bold text-base flex items-center gap-2">
              <FiShield className="text-indigo-400" /> {t('library_guidelines')}
            </h3>
            <div className="space-y-3 text-xs leading-relaxed font-light text-white/60">
              <div className="flex gap-2">
                <FiAlertCircle className="text-indigo-400 shrink-0 mt-0.5 text-sm" />
                <p>{t('guideline_capacity')}</p>
              </div>
              <div className="flex gap-2">
                <FiAlertCircle className="text-indigo-400 shrink-0 mt-0.5 text-sm" />
                <p>{t('guideline_duration')}</p>
              </div>
              <div className="flex gap-2">
                <FiAlertCircle className="text-indigo-400 shrink-0 mt-0.5 text-sm" />
                <p>{t('guideline_penalty')}</p>
              </div>
            </div>
          </div>

          {/* Admin Diagnostics */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-white font-bold text-base flex items-center gap-2">
              <FiDatabase className="text-indigo-400" /> {t('diagnostics')}
            </h3>
            <p className="text-white/40 text-xs font-light">{t('diagnostics_desc')}</p>

            <div className="space-y-3 pt-2">
              {[
                { label: t('app_name'), val: systemConfig.appName, icon: FiSettings },
                { label: t('version_build'), val: systemConfig.version, icon: FiSliders },
                { label: t('server_state'), val: systemConfig.serverStatus, icon: FiCpu, highlight: 'text-emerald-400 font-semibold' },
                { label: t('database_engine'), val: systemConfig.databaseType, icon: FiHardDrive },
                { label: t('storage_used'), val: systemConfig.storageUsed, icon: FiGlobe }
              ].map(cfg => (
                <div key={cfg.label} className="flex items-center justify-between text-xs">
                  <span className="text-white/40 flex items-center gap-1.5 font-light">
                    <cfg.icon className="text-white/20 text-xs shrink-0" /> {cfg.label}
                  </span>
                  <span className={cfg.highlight || 'text-white/70 font-mono'}>{cfg.val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
