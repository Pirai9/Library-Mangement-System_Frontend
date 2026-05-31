import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { booksApi, categoriesApi, borrowingsApi, reservationsApi, usersApi } from '@/api/axios'
import { useAuth } from '@/context/AuthContext'
import BookCard from '@/components/ui/BookCard'
import DataTable from '@/components/ui/DataTable'
import Modal from '@/components/ui/Modal'
import toast from 'react-hot-toast'
import QRCode from 'react-qr-code'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiPlus, FiGrid, FiList, FiSearch, FiEdit, FiTrash2,
  FiBook, FiBookOpen, FiClock, FiCalendar, FiSmartphone, FiCpu,
  FiTag, FiUser, FiInfo, FiSliders, FiDollarSign, FiFileText
} from 'react-icons/fi'

export default function Books() {
  const { user, isAdmin, isLibrarian, isStudent } = useAuth()
  const queryClient = useQueryClient()
  const canManage = isAdmin || isLibrarian

  const [searchParams] = useSearchParams()
  const categoryParam = searchParams.get('category') || ''

  // Layout & Filter states
  const [viewMode, setViewMode] = useState('grid')
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState(categoryParam)
  const [availability, setAvailability] = useState('all')
  const [sortBy, setSortBy] = useState('title')

  // Modals state
  const [addEditModal, setAddEditModal] = useState({ open: false, mode: 'create', book: null })
  const [deleteModal, setDeleteModal] = useState({ open: false, book: null })
  const [qrModal, setQrModal] = useState({ open: false, book: null })
  const [borrowModal, setBorrowModal] = useState({ open: false, book: null })
  const [reserveModal, setReserveModal] = useState({ open: false, book: null })

  // Add/Edit Form state
  const [formData, setFormData] = useState({
    title: '', author: '', isbn: '', category_id: '',
    publisher: '', year: '', description: '', quantity: 1,
    shelf_location: '', language: 'English', pages: '', price: '0', tags: ''
  })
  const [coverFile, setCoverFile] = useState(null)

  // Borrow Form state (for Librarian to select student, students borrow for themselves)
  const [borrowStudentId, setBorrowStudentId] = useState('')
  const [borrowDays, setBorrowDays] = useState(14)

  // Fetching categories
  const { data: categories } = useQuery({
    queryKey: ['categories-list'],
    queryFn: async () => {
      const res = await categoriesApi.getAll()
      return res.data?.data || []
    }
  })

  // Fetching active students for borrowing autocomplete (for librarians)
  const { data: students } = useQuery({
    queryKey: ['students-list'],
    queryFn: async () => {
      if (!canManage) return []
      const res = await usersApi.getAll({ role: 'student' })
      return res.data?.data?.data || []
    },
    enabled: !!canManage
  })

  // Fetching books with filters
  const { data: booksData, isLoading } = useQuery({
    queryKey: ['books', page, search, category, availability, sortBy],
    queryFn: async () => {
      const res = await booksApi.getAll({
        page,
        search,
        category_id: category,
        availability,
        sort: sortBy
      })
      return res.data?.data
    }
  })

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data) => booksApi.create(data),
    onSuccess: () => {
      toast.success('Book created successfully! 📚')
      queryClient.invalidateQueries(['books'])
      setAddEditModal({ open: false, mode: 'create', book: null })
    },
    onError: (err) => {
      const serverErrors = err.response?.data?.errors
      if (serverErrors) {
        const firstError = Object.values(serverErrors)[0]?.[0]
        toast.error(firstError || 'Failed to create book')
      } else {
        toast.error(err.response?.data?.message || 'Failed to create book')
      }
    }
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => booksApi.update(id, data),
    onSuccess: () => {
      toast.success('Book updated successfully! 📝')
      queryClient.invalidateQueries(['books'])
      setAddEditModal({ open: false, mode: 'create', book: null })
    },
    onError: (err) => {
      const serverErrors = err.response?.data?.errors
      if (serverErrors) {
        const firstError = Object.values(serverErrors)[0]?.[0]
        toast.error(firstError || 'Failed to update book')
      } else {
        toast.error(err.response?.data?.message || 'Failed to update book')
      }
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => booksApi.delete(id),
    onSuccess: () => {
      toast.success('Book deleted successfully!')
      queryClient.invalidateQueries(['books'])
      setDeleteModal({ open: false, book: null })
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to delete book')
    }
  })

  const borrowMutation = useMutation({
    mutationFn: (data) => borrowingsApi.borrow(data),
    onSuccess: () => {
      toast.success('Book borrowed successfully! Enjoy reading 📖')
      queryClient.invalidateQueries(['books'])
      setBorrowModal({ open: false, book: null })
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to borrow book')
    }
  })

  const reserveMutation = useMutation({
    mutationFn: (data) => reservationsApi.reserve(data),
    onSuccess: (res) => {
      toast.success(`Book reserved! Queue position: ${res.data?.queue_position || 1} ⏰`)
      queryClient.invalidateQueries(['books'])
      setReserveModal({ open: false, book: null })
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to reserve book')
    }
  })

  // Handlers
  const handleOpenAdd = () => {
    setFormData({
      title: '', author: '', isbn: '', category_id: '',
      publisher: '', year: new Date().getFullYear(), description: '',
      quantity: 1, shelf_location: '', language: 'English', pages: '', price: '0', tags: ''
    })
    setCoverFile(null)
    setAddEditModal({ open: true, mode: 'create', book: null })
  }

  const handleOpenEdit = (book) => {
    setFormData({
      title: book.title || '',
      author: book.author || '',
      isbn: book.isbn || '',
      category_id: book.category_id || '',
      publisher: book.publisher || '',
      year: book.publication_year || '',
      description: book.description || '',
      quantity: book.total_quantity || 1,
      shelf_location: book.shelf_location || '',
      language: book.language || 'English',
      pages: book.pages || '',
      price: book.price || '0',
      tags: book.tags || ''
    })
    setCoverFile(null)
    setAddEditModal({ open: true, mode: 'edit', book })
  }

  const handleSubmitBook = (e) => {
    e.preventDefault()
    const data = new FormData()
    Object.keys(formData).forEach(key => {
      if (formData[key] !== null && formData[key] !== undefined) {
        if (key === 'year') {
          data.append('publication_year', formData[key])
        } else if (key === 'quantity') {
          data.append('total_quantity', formData[key])
        } else {
          data.append(key, formData[key])
        }
      }
    })
    if (coverFile) {
      data.append('cover_image', coverFile)
    }

    if (addEditModal.mode === 'create') {
      createMutation.mutate(data)
    } else {
      updateMutation.mutate({ id: addEditModal.book.id, data })
    }
  }

  const handleBorrowSubmit = (e) => {
    e.preventDefault()
    if (!borrowModal.book) return
    const payload = {
      book_id: borrowModal.book.id,
      days: borrowDays
    }
    if (canManage) {
      if (!borrowStudentId) {
        toast.error('Please select a student')
        return
      }
      payload.user_id = borrowStudentId
    }
    borrowMutation.mutate(payload)
  }

  const handleReserveSubmit = (e) => {
    e.preventDefault()
    if (!reserveModal.book) return
    reserveMutation.mutate({ book_id: reserveModal.book.id })
  }

  const columns = [
    {
      key: 'cover_image_url',
      label: 'Cover',
      render: (val, row) => (
        <div className="w-10 h-14 rounded overflow-hidden bg-white/5 border border-white/10 flex items-center justify-center">
          {val ? (
            <img src={val} alt={row.title} className="w-full h-full object-cover" />
          ) : (
            <FiBook className="text-white/20" />
          )}
        </div>
      )
    },
    { key: 'title', label: 'Title', sortable: true },
    { key: 'author', label: 'Author', sortable: true },
    {
      key: 'category',
      label: 'Category',
      render: (val) => (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium"
          style={{ backgroundColor: `${val?.color || '#6366f1'}20`, color: val?.color || '#6366f1' }}>
          {val?.name || 'Uncategorized'}
        </span>
      )
    },
    { key: 'isbn', label: 'ISBN' },
    {
      key: 'available_quantity',
      label: 'Availability',
      render: (val, row) => (
        <span className={`text-xs px-2 py-0.5 rounded-full ${val > 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
          {val > 0 ? `${val} / ${row.quantity} available` : 'Unavailable'}
        </span>
      )
    },
    { key: 'shelf_location', label: 'Shelf Location' },
    {
      key: 'actions',
      label: 'Actions',
      render: (val, row) => (
        <div className="flex items-center gap-1.5">
          <button onClick={() => setQrModal({ open: true, book: row })} className="btn-secondary p-2 text-xs" title="QR Code">
            <FiSmartphone />
          </button>
          {isStudent && (
            <>
              {row.available_quantity > 0 ? (
                <button onClick={() => setBorrowModal({ open: true, book: row })} className="btn-primary py-1 px-2.5 text-xs">
                  Borrow
                </button>
              ) : (
                <button onClick={() => setReserveModal({ open: true, book: row })} className="btn-secondary py-1 px-2.5 text-xs text-amber-400">
                  Reserve
                </button>
              )}
            </>
          )}
          {canManage && (
            <>
              <button onClick={() => setBorrowModal({ open: true, book: row })} className="btn-primary py-1 px-2.5 text-xs">
                Issue
              </button>
              <button onClick={() => handleOpenEdit(row)} className="btn-secondary p-2 text-xs" title="Edit">
                <FiEdit />
              </button>
              <button onClick={() => setDeleteModal({ open: true, book: row })} className="btn-danger p-2 text-xs" title="Delete">
                <FiTrash2 />
              </button>
            </>
          )}
        </div>
      )
    }
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Library Collection</h1>
          <p className="text-white/40 text-sm">Search, filter, borrow, and manage catalog books</p>
        </div>
        <div className="flex items-center gap-2">
          {canManage && (
            <button onClick={handleOpenAdd} className="btn-primary rounded-xl text-xs py-2.5">
              <FiPlus /> Add New Book
            </button>
          )}
          <div className="flex items-center border border-white/10 rounded-xl overflow-hidden bg-white/5">
            <button onClick={() => setViewMode('grid')} className={`p-2.5 text-sm transition-all ${viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'text-white/40 hover:text-white'}`}>
              <FiGrid />
            </button>
            <button onClick={() => setViewMode('table')} className={`p-2.5 text-sm transition-all ${viewMode === 'table' ? 'bg-indigo-600 text-white' : 'text-white/40 hover:text-white'}`}>
              <FiList />
            </button>
          </div>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="glass-card p-4 flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-base" />
          <input
            type="text"
            placeholder="Search title, author, publisher, ISBN..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            className="input-dark pl-11"
          />
        </div>
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <FiTag className="text-white/30" />
            <select
              value={category}
              onChange={(e) => { setCategory(e.target.value); setPage(1) }}
              className="input-dark py-2 text-xs"
              style={{ width: '140px' }}
            >
              <option value="">All Categories</option>
              {categories?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <FiSliders className="text-white/30" />
            <select
              value={availability}
              onChange={(e) => { setAvailability(e.target.value); setPage(1) }}
              className="input-dark py-2 text-xs"
              style={{ width: '130px' }}
            >
              <option value="all">All Books</option>
              <option value="available">Available Only</option>
              <option value="unavailable">Out of Stock</option>
            </select>
          </div>

          <select
            value={sortBy}
            onChange={(e) => { setSortBy(e.target.value); setPage(1) }}
            className="input-dark py-2 text-xs"
            style={{ width: '130px' }}
          >
            <option value="title">Sort by Title</option>
            <option value="author">Sort by Author</option>
            <option value="year">Sort by Year</option>
            <option value="rating">Sort by Rating</option>
            <option value="created_at">Date Added</option>
          </select>
        </div>
      </div>

      {/* Main Content View */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="glass-card p-4 space-y-4">
              <div className="skeleton aspect-[2/3] rounded-xl w-full" />
              <div className="skeleton h-4 rounded w-3/4" />
              <div className="skeleton h-3 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : viewMode === 'grid' ? (
        booksData?.data && booksData.data.length > 0 ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
              {booksData.data.map(book => (
                <BookCard
                  key={book.id}
                  book={book}
                  onBorrow={() => setBorrowModal({ open: true, book })}
                  onReserve={() => setReserveModal({ open: true, book })}
                  showActions={true}
                />
              ))}
            </div>
            {/* Pagination */}
            {booksData.last_page > 1 && (
              <div className="flex items-center justify-center gap-1 mt-6">
                {Array.from({ length: booksData.last_page }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-8 h-8 rounded-lg text-xs font-semibold ${p === page ? 'bg-indigo-600 text-white' : 'text-white/40 hover:text-white bg-white/5'}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
            <FiBook className="text-white/20 text-5xl mb-3 animate-pulse" />
            <p className="text-white/40 text-sm">No books matching your query found.</p>
          </div>
        )
      ) : (
        <DataTable
          columns={columns}
          data={booksData?.data || []}
          loading={isLoading}
          pagination={{
            from: booksData?.from,
            to: booksData?.to,
            total: booksData?.total,
            current_page: booksData?.current_page || 1,
            last_page: booksData?.last_page || 1
          }}
          onPageChange={setPage}
        />
      )}

      {/* ── ADD/EDIT BOOK MODAL ────────────────────────────────────── */}
      <Modal
        isOpen={addEditModal.open}
        onClose={() => setAddEditModal({ open: false, mode: 'create', book: null })}
        title={addEditModal.mode === 'create' ? 'Add New Book' : 'Edit Book'}
        size="lg"
      >
        <form onSubmit={handleSubmitBook} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Book Title</label>
              <input
                type="text" required
                value={formData.title}
                onChange={e => setFormData(f => ({ ...f, title: e.target.value }))}
                className="input-dark text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Author</label>
              <input
                type="text" required
                value={formData.author}
                onChange={e => setFormData(f => ({ ...f, author: e.target.value }))}
                className="input-dark text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">ISBN</label>
              <input
                type="text" required
                value={formData.isbn}
                onChange={e => setFormData(f => ({ ...f, isbn: e.target.value }))}
                className="input-dark text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Category</label>
              <select
                required
                value={formData.category_id}
                onChange={e => setFormData(f => ({ ...f, category_id: e.target.value }))}
                className="input-dark text-xs py-2"
              >
                <option value="">Choose category</option>
                {categories?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Publisher</label>
              <input
                type="text"
                value={formData.publisher}
                onChange={e => setFormData(f => ({ ...f, publisher: e.target.value }))}
                className="input-dark text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Pub Year</label>
              <input
                type="number"
                value={formData.year}
                onChange={e => setFormData(f => ({ ...f, year: e.target.value }))}
                className="input-dark text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Pages</label>
              <input
                type="number"
                value={formData.pages}
                onChange={e => setFormData(f => ({ ...f, pages: e.target.value }))}
                className="input-dark text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Quantity</label>
              <input
                type="number" min={1} required
                value={formData.quantity}
                onChange={e => setFormData(f => ({ ...f, quantity: e.target.value }))}
                className="input-dark text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Shelf Location</label>
              <input
                type="text"
                value={formData.shelf_location}
                onChange={e => setFormData(f => ({ ...f, shelf_location: e.target.value }))}
                className="input-dark text-xs"
                placeholder="A-12"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Description</label>
            <textarea
              value={formData.description}
              onChange={e => setFormData(f => ({ ...f, description: e.target.value }))}
              className="input-dark text-xs h-20 py-2 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Book Cover</label>
            <input
              type="file" accept="image/*"
              onChange={e => setCoverFile(e.target.files[0])}
              className="input-dark text-xs py-2 file:bg-indigo-600 file:border-none file:text-white file:px-3 file:py-1 file:rounded file:mr-3"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-white/5">
            <button
              type="button"
              onClick={() => setAddEditModal({ open: false, mode: 'create', book: null })}
              className="btn-secondary text-xs py-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="btn-primary text-xs py-2"
            >
              {addEditModal.mode === 'create' ? 'Save Book' : 'Update Book'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── DELETE MODAL ──────────────────────────────────────────── */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, book: null })}
        title="Delete Book"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-white/70 text-sm">
            Are you sure you want to delete <span className="text-rose-400 font-semibold">"{deleteModal.book?.title}"</span>? This action is permanent.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setDeleteModal({ open: false, book: null })} className="btn-secondary text-xs py-2">
              Cancel
            </button>
            <button onClick={() => deleteMutation.mutate(deleteModal.book.id)} className="btn-danger text-xs py-2">
              Yes, Delete
            </button>
          </div>
        </div>
      </Modal>

      {/* ── QR CODE MODAL ─────────────────────────────────────────── */}
      <Modal
        isOpen={qrModal.open}
        onClose={() => setQrModal({ open: false, book: null })}
        title="Scan Book QR Code"
        size="sm"
      >
        <div className="flex flex-col items-center justify-center p-6 space-y-4">
          <div className="p-4 bg-white rounded-2xl flex items-center justify-center shadow-xl">
            {qrModal.book && (
              <QRCode
                value={JSON.stringify({
                  id: qrModal.book.id,
                  title: qrModal.book.title,
                  isbn: qrModal.book.isbn,
                  shelf: qrModal.book.shelf_location
                })}
                size={180}
              />
            )}
          </div>
          <p className="text-white/80 font-bold text-center text-sm">{qrModal.book?.title}</p>
          <p className="text-white/40 font-mono text-center text-xs">ISBN: {qrModal.book?.isbn}</p>
        </div>
      </Modal>

      {/* ── BORROW MODAL ──────────────────────────────────────────── */}
      <Modal
        isOpen={borrowModal.open}
        onClose={() => setBorrowModal({ open: false, book: null })}
        title="Confirm Borrowing"
        size="sm"
      >
        <form onSubmit={handleBorrowSubmit} className="space-y-4">
          <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
            <div className="w-10 h-14 bg-white/5 border border-white/10 rounded flex items-center justify-center shrink-0">
              <FiBook className="text-white/30" />
            </div>
            <div>
              <p className="text-white text-xs font-bold leading-tight">{borrowModal.book?.title}</p>
              <p className="text-white/40 text-[10px] mt-0.5">Author: {borrowModal.book?.author}</p>
              <p className="text-emerald-400 text-[10px] mt-1 font-semibold">Available: {borrowModal.book?.available_quantity}</p>
            </div>
          </div>

          {canManage && (
            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Select Student</label>
              <select
                required
                value={borrowStudentId}
                onChange={e => setBorrowStudentId(e.target.value)}
                className="input-dark text-xs py-2"
              >
                <option value="">Choose student...</option>
                {students?.map(s => (
                  <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Borrow Duration</label>
            <select
              value={borrowDays}
              onChange={e => setBorrowDays(Number(e.target.value))}
              className="input-dark text-xs py-2"
            >
              <option value={7}>7 Days (1 Week)</option>
              <option value={14}>14 Days (2 Weeks)</option>
              <option value={21}>21 Days (3 Weeks)</option>
              <option value={30}>30 Days (1 Month)</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setBorrowModal({ open: false, book: null })} className="btn-secondary text-xs py-2">
              Cancel
            </button>
            <button type="submit" disabled={borrowMutation.isPending} className="btn-primary text-xs py-2">
              Confirm Borrow
            </button>
          </div>
        </form>
      </Modal>

      {/* ── RESERVE MODAL ─────────────────────────────────────────── */}
      <Modal
        isOpen={reserveModal.open}
        onClose={() => setReserveModal({ open: false, book: null })}
        title="Confirm Reservation"
        size="sm"
      >
        <form onSubmit={handleReserveSubmit} className="space-y-4">
          <p className="text-white/70 text-sm">
            Book <span className="text-indigo-400 font-bold">"{reserveModal.book?.title}"</span> is currently out of stock. Would you like to reserve a copy and join the queue?
          </p>
          <div className="flex items-center gap-2 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-300">
            <FiInfo />
            <span>You will be notified once a copy becomes available for pickup.</span>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setReserveModal({ open: false, book: null })} className="btn-secondary text-xs py-2">
              Cancel
            </button>
            <button type="submit" disabled={reserveMutation.isPending} className="btn-primary text-xs py-2">
              Confirm Reservation
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
