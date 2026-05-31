import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { categoriesApi } from '@/api/axios'
import { useAuth } from '@/context/AuthContext'
import Modal from '@/components/ui/Modal'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'
import * as Icons from 'react-icons/fi'
import {
  FiPlus, FiEdit, FiTrash2, FiTag, FiFolder, FiGrid,
  FiBookOpen, FiBookmark, FiInfo, FiHash
} from 'react-icons/fi'

export default function Categories() {
  const { isAdmin, isLibrarian } = useAuth()
  const queryClient = useQueryClient()
  const canManage = isAdmin || isLibrarian
  const navigate = useNavigate()

  const handleCategoryClick = (categoryId) => {
    navigate(`/books?category=${categoryId}`)
  }

  const [addEditModal, setAddEditModal] = useState({ open: false, mode: 'create', category: null })
  const [deleteModal, setDeleteModal] = useState({ open: false, category: null })

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: '#6366f1',
    icon: 'FiFolder'
  })

  // Fetch Categories
  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories-all'],
    queryFn: async () => {
      const res = await categoriesApi.getAll()
      return res.data?.data || []
    }
  })

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data) => categoriesApi.create(data),
    onSuccess: () => {
      toast.success('Category created successfully! 🏷️')
      queryClient.invalidateQueries(['categories-all'])
      setAddEditModal({ open: false, mode: 'create', category: null })
    },
    onError: (err) => {
      const serverErrors = err.response?.data?.errors
      if (serverErrors) {
        const firstError = Object.values(serverErrors)[0]?.[0]
        toast.error(firstError || 'Failed to create category')
      } else {
        toast.error(err.response?.data?.message || 'Failed to create category')
      }
    }
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => categoriesApi.update(id, data),
    onSuccess: () => {
      toast.success('Category updated successfully! 📝')
      queryClient.invalidateQueries(['categories-all'])
      setAddEditModal({ open: false, mode: 'create', category: null })
    },
    onError: (err) => {
      const serverErrors = err.response?.data?.errors
      if (serverErrors) {
        const firstError = Object.values(serverErrors)[0]?.[0]
        toast.error(firstError || 'Failed to update category')
      } else {
        toast.error(err.response?.data?.message || 'Failed to update category')
      }
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => categoriesApi.delete(id),
    onSuccess: () => {
      toast.success('Category deleted successfully!')
      queryClient.invalidateQueries(['categories-all'])
      setDeleteModal({ open: false, category: null })
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to delete category')
    }
  })

  const handleOpenAdd = () => {
    setFormData({ name: '', description: '', color: '#6366f1', icon: 'FiFolder' })
    setAddEditModal({ open: true, mode: 'create', category: null })
  }

  const handleOpenEdit = (category) => {
    setFormData({
      name: category.name || '',
      description: category.description || '',
      color: category.color || '#6366f1',
      icon: category.icon || 'FiFolder'
    })
    setAddEditModal({ open: true, mode: 'edit', category })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (addEditModal.mode === 'create') {
      createMutation.mutate(formData)
    } else {
      updateMutation.mutate({ id: addEditModal.category.id, data: formData })
    }
  }

  const defaultIcons = ['FiFolder', 'FiBookOpen', 'FiTag', 'FiBookmark', 'FiGrid', 'FiHash']

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Categories</h1>
          <p className="text-white/40 text-sm font-light">Browse, search, and manage book genres or collections</p>
        </div>
        {canManage && (
          <button onClick={handleOpenAdd} className="btn-primary rounded-xl text-xs py-2.5">
            <FiPlus /> Add Category
          </button>
        )}
      </div>

      {/* Categories Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-card p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="skeleton w-12 h-12 rounded-xl" />
                <div className="space-y-2 flex-1">
                  <div className="skeleton h-4 rounded w-3/4" />
                  <div className="skeleton h-3 rounded w-1/2" />
                </div>
              </div>
              <div className="skeleton h-10 rounded w-full" />
            </div>
          ))}
        </div>
      ) : categories && categories.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {categories.map((category) => (
            <motion.div
              key={category.id}
              whileHover={{ y: -5 }}
              transition={{ duration: 0.2 }}
              onClick={() => handleCategoryClick(category.id)}
              className="glass-card p-5 relative overflow-hidden flex flex-col justify-between cursor-pointer"
              style={{
                border: `1px solid ${category.color || '#6366f1'}33`,
                boxShadow: `0 8px 30px ${category.color || '#6366f1'}06`
              }}
            >
              {/* Backglow */}
              <div className="absolute top-[-10%] right-[-10%] w-24 h-24 rounded-full pointer-events-none"
                style={{ background: `radial-gradient(circle, ${category.color || '#6366f1'}15 0%, transparent 70%)` }} />

              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center border shrink-0"
                      style={{
                        backgroundColor: `${category.color || '#6366f1'}1a`,
                        borderColor: `${category.color || '#6366f1'}40`,
                        color: category.color || '#6366f1'
                      }}>
                      {(() => {
                        const IconComponent = Icons[category.icon] || Icons.FiTag
                        return <IconComponent className="text-xl" />
                      })()}
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-base leading-tight">{category.name}</h3>
                      <span className="text-[10px] text-white/40 font-mono mt-0.5 block">{category.slug}</span>
                    </div>
                  </div>

                  {canManage && (
                    <div className="flex items-center gap-1.5">
                      <button onClick={(e) => { e.stopPropagation(); handleOpenEdit(category) }} className="text-white/40 hover:text-white transition-colors p-1" title="Edit">
                        <FiEdit className="text-sm" />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); setDeleteModal({ open: true, category }) }} className="text-white/40 hover:text-rose-400 transition-colors p-1" title="Delete">
                        <FiTrash2 className="text-sm" />
                      </button>
                    </div>
                  )}
                </div>

                <p className="text-white/50 text-xs leading-relaxed font-light min-h-[40px] line-clamp-2">
                  {category.description || 'No description provided.'}
                </p>
              </div>

              <div className="mt-5 pt-4 flex items-center justify-between" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                <span className="text-[11px] text-white/30 uppercase tracking-wider font-semibold">Collection Size</span>
                <span className="text-xs font-bold text-white px-2 py-0.5 rounded-full" style={{ backgroundColor: `${category.color || '#6366f1'}20`, color: category.color || '#6366f1' }}>
                  {category.books_count || 0} books
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
          <FiTag className="text-white/20 text-5xl mb-3" />
          <p className="text-white/40 text-sm">No categories configured yet.</p>
        </div>
      )}

      {/* ── ADD/EDIT CATEGORY MODAL ────────────────────────────────── */}
      <Modal
        isOpen={addEditModal.open}
        onClose={() => setAddEditModal({ open: false, mode: 'create', category: null })}
        title={addEditModal.mode === 'create' ? 'Add New Category' : 'Edit Category'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Category Name</label>
            <input
              type="text" required
              value={formData.name}
              onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Science Fiction"
              className="input-dark text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Description</label>
            <textarea
              value={formData.description}
              onChange={e => setFormData(f => ({ ...f, description: e.target.value }))}
              placeholder="Enter category description..."
              className="input-dark text-xs h-24 py-2 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Color Hex</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={formData.color}
                  onChange={e => setFormData(f => ({ ...f, color: e.target.value }))}
                  className="w-10 h-9 rounded-lg border-none cursor-pointer bg-transparent"
                />
                <input
                  type="text" required
                  value={formData.color}
                  onChange={e => setFormData(f => ({ ...f, color: e.target.value }))}
                  className="input-dark text-xs flex-1 font-mono uppercase"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Icon Type</label>
              <select
                value={formData.icon}
                onChange={e => setFormData(f => ({ ...f, icon: e.target.value }))}
                className="input-dark text-xs py-2"
              >
                {defaultIcons.map(ic => <option key={ic} value={ic}>{ic}</option>)}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-white/5">
            <button
              type="button"
              onClick={() => setAddEditModal({ open: false, mode: 'create', category: null })}
              className="btn-secondary text-xs py-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="btn-primary text-xs py-2"
            >
              {addEditModal.mode === 'create' ? 'Save Category' : 'Update Category'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── DELETE CONFIRMATION ───────────────────────────────────── */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, category: null })}
        title="Delete Category"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-white/70 text-sm leading-relaxed">
            Are you sure you want to delete category <span className="text-rose-400 font-semibold">"{deleteModal.category?.name}"</span>?
          </p>
          <div className="flex items-center gap-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-300">
            <FiInfo className="shrink-0" />
            <span>Warning: This will untag books in this category.</span>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setDeleteModal({ open: false, category: null })} className="btn-secondary text-xs py-2">
              Cancel
            </button>
            <button onClick={() => deleteMutation.mutate(deleteModal.category.id)} className="btn-danger text-xs py-2">
              Yes, Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
