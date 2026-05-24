import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { authApi, booksApi } from '@/api/axios'
import { useAuth } from '@/context/AuthContext'
import BookCard from '@/components/ui/BookCard'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'
import {
  FiUser, FiMail, FiPhone, FiInfo, FiKey, FiCamera,
  FiBookOpen, FiBookmark, FiHeart, FiShield, FiSliders
} from 'react-icons/fi'

export default function Profile() {
  const { user, verifyAuth } = useAuth()
  const queryClient = useQueryClient()

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    name: '', bio: '', phone: '', department: '', student_id: ''
  })
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState('')

  // Password Form State
  const [passForm, setPassForm] = useState({
    current_password: '', password: '', password_confirmation: ''
  })

  // Sync profile details
  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        bio: user.bio || '',
        phone: user.phone || '',
        department: user.department || '',
        student_id: user.student_id || ''
      })
      setAvatarPreview(user.avatar_url || '')
    }
  }, [user])

  // Fetch Favorite Books
  const { data: favorites, isLoading: favsLoading } = useQuery({
    queryKey: ['favorites-books'],
    queryFn: async () => {
      const res = await booksApi.getFavorites()
      return res.data
    }
  })

  // Mutations
  const updateProfileMutation = useMutation({
    mutationFn: (data) => authApi.updateProfile(data),
    onSuccess: async () => {
      toast.success('Profile updated successfully! 🎉')
      await verifyAuth() // Refresh user data in Context
      queryClient.invalidateQueries(['favorites-books'])
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    }
  })

  const changePassMutation = useMutation({
    mutationFn: (data) => authApi.changePassword(data),
    onSuccess: () => {
      toast.success('Password changed successfully! 🔑')
      setPassForm({ current_password: '', password: '', password_confirmation: '' })
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to change password')
    }
  })

  const handleAvatarChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setAvatarFile(file)
      setAvatarPreview(URL.createObjectURL(file))
    }
  }

  const handleProfileSubmit = (e) => {
    e.preventDefault()
    const data = new FormData()
    data.append('name', profileForm.name)
    data.append('bio', profileForm.bio)
    data.append('phone', profileForm.phone)
    if (user?.role === 'student') {
      data.append('department', profileForm.department)
      data.append('student_id', profileForm.student_id)
    }
    if (avatarFile) {
      data.append('avatar', avatarFile)
    }

    updateProfileMutation.mutate(data)
  }

  const handlePassSubmit = (e) => {
    e.preventDefault()
    if (passForm.password !== passForm.password_confirmation) {
      toast.error('New passwords do not match')
      return
    }
    changePassMutation.mutate(passForm)
  }

  const handleFavoriteToggle = async (bookId) => {
    try {
      await booksApi.toggleFavorite(bookId)
      queryClient.invalidateQueries(['favorites-books'])
      toast.success('Favorites updated!')
    } catch {
      toast.error('Failed to toggle favorite')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-card p-6 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* Glow */}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-indigo-500/10 to-violet-500/10 pointer-events-none" />

        <div className="flex items-center gap-4 relative z-10">
          <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-white/5 border border-white/10 shrink-0">
            {avatarPreview ? (
              <img src={avatarPreview} alt={user?.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-indigo-500/10 text-indigo-400">
                <FiUser className="text-3xl" />
              </div>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white leading-none">{user?.name}</h2>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-400">
                {user?.role}
              </span>
            </div>
            <p className="text-white/40 text-xs mt-1.5">{user?.email}</p>
            {user?.bio && <p className="text-white/60 text-xs italic mt-2 font-light">"{user.bio}"</p>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Form: Edit Profile */}
        <div className="glass-card p-6 lg:col-span-2 space-y-6">
          <div>
            <h3 className="text-white font-bold text-base">Account Profile</h3>
            <p className="text-white/40 text-xs mt-0.5 font-light">Configure details for your library profile card</p>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            {/* Avatar upload option */}
            <div className="flex items-center gap-4">
              <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-white/5 border border-white/10 shrink-0">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <FiUser className="text-white/20 text-2xl mx-auto mt-4" />
                )}
              </div>
              <div>
                <label className="btn-secondary text-[11px] font-semibold py-1.5 px-3 rounded-lg flex items-center gap-1.5 cursor-pointer">
                  <FiCamera /> Change Avatar
                  <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                </label>
                <p className="text-[10px] text-white/30 mt-1">JPEG/PNG, maximum size 2MB</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Full Name</label>
                <div className="relative">
                  <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                  <input
                    type="text" required
                    value={profileForm.name}
                    onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))}
                    className="input-dark text-xs pl-9"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Phone Number</label>
                <div className="relative">
                  <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={e => setProfileForm(f => ({ ...f, phone: e.target.value }))}
                    className="input-dark text-xs pl-9"
                  />
                </div>
              </div>
            </div>

            {user?.role === 'student' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Student ID</label>
                  <input
                    type="text"
                    value={profileForm.student_id}
                    onChange={e => setProfileForm(f => ({ ...f, student_id: e.target.value }))}
                    className="input-dark text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Department</label>
                  <input
                    type="text"
                    value={profileForm.department}
                    onChange={e => setProfileForm(f => ({ ...f, department: e.target.value }))}
                    className="input-dark text-xs"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Bio / Description</label>
              <textarea
                value={profileForm.bio}
                onChange={e => setProfileForm(f => ({ ...f, bio: e.target.value }))}
                placeholder="Write a brief intro..."
                className="input-dark text-xs h-20 py-2 resize-none"
              />
            </div>

            <button type="submit" disabled={updateProfileMutation.isPending} className="btn-primary text-xs py-2">
              Save Changes
            </button>
          </form>
        </div>

        {/* Right Form: Change Password */}
        <div className="glass-card p-6 space-y-6">
          <div>
            <h3 className="text-white font-bold text-base">Change Password</h3>
            <p className="text-white/40 text-xs mt-0.5 font-light">Update your password parameters</p>
          </div>

          <form onSubmit={handlePassSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Current Password</label>
              <div className="relative">
                <FiKey className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="password" required
                  value={passForm.current_password}
                  onChange={e => setPassForm(f => ({ ...f, current_password: e.target.value }))}
                  className="input-dark text-xs pl-9"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">New Password</label>
              <div className="relative">
                <FiKey className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="password" required
                  value={passForm.password}
                  onChange={e => setPassForm(f => ({ ...f, password: e.target.value }))}
                  className="input-dark text-xs pl-9"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Confirm New Password</label>
              <div className="relative">
                <FiKey className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="password" required
                  value={passForm.password_confirmation}
                  onChange={e => setPassForm(f => ({ ...f, password_confirmation: e.target.value }))}
                  className="input-dark text-xs pl-9"
                />
              </div>
            </div>

            <button type="submit" disabled={changePassMutation.isPending} className="btn-primary text-xs py-2 w-full justify-center">
              Update Password
            </button>
          </form>
        </div>
      </div>

      {/* Favorite Books Section */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-6">
          <FiHeart className="text-rose-500 fill-rose-500 text-lg" />
          <div>
            <h3 className="text-white font-bold text-base">Favorite Collection</h3>
            <p className="text-white/40 text-xs font-light">Books you have favorited or bookmarked</p>
          </div>
        </div>

        {favsLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="glass-card p-4 space-y-4">
                <div className="skeleton aspect-[2/3] rounded-xl w-full" />
                <div className="skeleton h-4 rounded w-3/4" />
              </div>
            ))}
          </div>
        ) : favorites && favorites.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {favorites.map(book => (
              <BookCard
                key={book.id}
                book={book}
                onFavorite={handleFavoriteToggle}
                showActions={false}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-10 border border-dashed border-white/10 rounded-xl bg-white/[0.01]">
            <FiBookmark className="text-white/20 text-3xl mb-2 animate-bounce" />
            <p className="text-white/40 text-xs">No favorites added yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}
