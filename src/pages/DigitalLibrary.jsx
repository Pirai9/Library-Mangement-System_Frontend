import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { digitalApi, booksApi } from '@/api/axios'
import { useAuth } from '@/context/AuthContext'
import Modal from '@/components/ui/Modal'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiBook, FiBookOpen, FiClock, FiFileText, FiMusic, FiPlus,
  FiTrash2, FiPlay, FiBookmark, FiDownload, FiCheckCircle, FiInfo
} from 'react-icons/fi'

export default function DigitalLibrary() {
  const { user, isAdmin, isLibrarian, isStudent } = useAuth()
  const queryClient = useQueryClient()
  const canManage = isAdmin || isLibrarian

  // Modal State
  const [uploadModal, setUploadModal] = useState(false)
  const [readerModal, setReaderModal] = useState({ open: false, resource: null })
  const [deleteModal, setDeleteModal] = useState({ open: false, resource: null })

  // Upload Form State
  const [uploadForm, setUploadForm] = useState({ book_id: '', file_type: 'pdf' })
  const [selectedFile, setSelectedFile] = useState(null)

  // Reader progress state
  const [currentProgress, setCurrentProgress] = useState(0)

  // Fetch Digital Resources
  const { data: resources, isLoading } = useQuery({
    queryKey: ['digital-resources-all'],
    queryFn: async () => {
      const res = await digitalApi.getAll()
      return res.data?.data?.data || []
    }
  })

  // Fetch books lists for upload selection
  const { data: books } = useQuery({
    queryKey: ['books-list-all'],
    queryFn: async () => {
      const res = await booksApi.getAll({ per_page: 100 })
      return res.data?.data?.data || []
    },
    enabled: canManage
  })

  // Mutations
  const uploadMutation = useMutation({
    mutationFn: (data) => digitalApi.upload(data),
    onSuccess: () => {
      toast.success('Digital resource added to catalog! 🚀')
      queryClient.invalidateQueries(['digital-resources-all'])
      setUploadModal(false)
      setSelectedFile(null)
      setUploadForm({ book_id: '', file_type: 'pdf' })
    },
    onError: (err) => {
      const serverErrors = err.response?.data?.errors
      if (serverErrors) {
        const firstError = Object.values(serverErrors)[0]?.[0]
        toast.error(firstError || 'Failed to upload resource')
      } else {
        toast.error(err.response?.data?.message || 'Failed to upload resource')
      }
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => digitalApi.delete(id),
    onSuccess: () => {
      toast.success('Resource deleted from digital catalog')
      queryClient.invalidateQueries(['digital-resources-all'])
      setDeleteModal({ open: false, resource: null })
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to delete resource')
    }
  })

  const updateProgressMutation = useMutation({
    mutationFn: ({ id, progress }) => digitalApi.updateProgress(id, { progress_percent: progress })
  })

  const handleUploadSubmit = (e) => {
    e.preventDefault()
    if (!selectedFile) {
      toast.error('Please choose a file')
      return
    }
    const data = new FormData()
    data.append('book_id', uploadForm.book_id)
    data.append('file_type', uploadForm.file_type)
    data.append('file', selectedFile)

    uploadMutation.mutate(data)
  }

  const handleOpenReader = (res) => {
    setReaderModal({ open: true, resource: res })
    // Retrieve progress or initialize to 0
    setCurrentProgress(res.reading_progress?.progress_percent || 0)
  }

  const handleUpdateProgress = (progress) => {
    setCurrentProgress(progress)
    updateProgressMutation.mutate({
      id: readerModal.resource.id,
      progress
    }, {
      onSuccess: () => {
        // Invalidate list to sync progress stats
        queryClient.invalidateQueries(['digital-resources-all'])
      }
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Digital Library</h1>
          <p className="text-white/40 text-sm font-light">Access e-books, research documents, and audiobooks online</p>
        </div>
        {canManage && (
          <button onClick={() => setUploadModal(true)} className="btn-primary rounded-xl text-xs py-2.5">
            <FiPlus /> Add Digital Resource
          </button>
        )}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-card p-5 space-y-4">
              <div className="skeleton h-48 rounded-xl w-full" />
              <div className="skeleton h-4 rounded w-3/4" />
              <div className="skeleton h-3 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : resources && resources.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {resources.map((res) => (
            <motion.div
              key={res.id}
              whileHover={{ y: -5 }}
              className="glass-card overflow-hidden flex flex-col justify-between"
            >
              {/* Header Visual */}
              <div className="relative aspect-video overflow-hidden flex items-center justify-center border-b border-white/5"
                style={{
                  background: res.file_type === 'pdf'
                    ? 'linear-gradient(135deg, rgba(239,68,68,0.15) 0%, rgba(239,68,68,0.05) 100%)'
                    : 'linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(16,185,129,0.05) 100%)'
                }}
              >
                <div className="flex flex-col items-center gap-2">
                  {res.file_type === 'pdf' ? (
                    <FiFileText className="text-5xl text-rose-400" />
                  ) : (
                    <FiMusic className="text-5xl text-emerald-400" />
                  )}
                  <span className="text-[10px] text-white/40 uppercase tracking-widest font-mono">
                    {res.file_type} Document
                  </span>
                </div>

                {canManage && (
                  <button
                    onClick={() => setDeleteModal({ open: true, resource: res })}
                    className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-black/40 hover:bg-rose-500/80 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition-all"
                  >
                    <FiTrash2 className="text-sm" />
                  </button>
                )}
              </div>

              {/* Info Body */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <h3 className="text-white font-bold text-sm leading-snug line-clamp-1">{res.book?.title || 'Unknown Book'}</h3>
                  <p className="text-white/40 text-xs">{res.book?.author || 'Unknown Author'}</p>
                </div>

                {/* Reading Progress */}
                <div className="mt-5 space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-semibold text-white/40 uppercase tracking-wider">
                    <span>Reading Progress</span>
                    <span className="text-indigo-400">{res.reading_progress?.progress_percent || 0}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                    <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                      style={{ width: `${res.reading_progress?.progress_percent || 0}%` }} />
                  </div>
                </div>

                <div className="mt-5 pt-4 flex items-center justify-between border-t border-white/5 gap-2">
                  <button onClick={() => handleOpenReader(res)} className="btn-primary flex-1 justify-center py-2 text-xs">
                    <FiPlay /> Open Reader
                  </button>
                  <a href={`/storage/${res.file_path}`} download className="btn-secondary p-2" title="Download">
                    <FiDownload className="text-sm" />
                  </a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
          <FiBookOpen className="text-white/20 text-5xl mb-3" />
          <p className="text-white/40 text-sm">No digital resources uploaded yet.</p>
        </div>
      )}

      {/* ── UPLOAD RESOURCE MODAL ──────────────────────────────────── */}
      <Modal
        isOpen={uploadModal}
        onClose={() => setUploadModal(false)}
        title="Add Digital Resource"
        size="md"
      >
        <form onSubmit={handleUploadSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Select Book Link</label>
            <select
              required
              value={uploadForm.book_id}
              onChange={e => setUploadForm(f => ({ ...f, book_id: e.target.value }))}
              className="input-dark text-xs py-2"
            >
              <option value="">Choose Book...</option>
              {books?.map(b => (
                <option key={b.id} value={b.id}>{b.title} by {b.author}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Resource Type</label>
            <select
              value={uploadForm.file_type}
              onChange={e => setUploadForm(f => ({ ...f, file_type: e.target.value }))}
              className="input-dark text-xs py-2"
            >
              <option value="pdf">PDF E-Book</option>
              <option value="audio">Audiobook (MP3)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/60 mb-1.5 uppercase">Choose File</label>
            <input
              type="file" required
              onChange={e => setSelectedFile(e.target.files[0])}
              className="input-dark text-xs py-2 file:bg-indigo-600 file:border-none file:text-white file:px-3 file:py-1 file:rounded file:mr-3"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-white/5">
            <button type="button" onClick={() => setUploadModal(false)} className="btn-secondary text-xs py-2">
              Cancel
            </button>
            <button type="submit" disabled={uploadMutation.isPending} className="btn-primary text-xs py-2">
              Start Upload
            </button>
          </div>
        </form>
      </Modal>

      {/* ── DIGITAL READER MODAL ───────────────────────────────────── */}
      <Modal
        isOpen={readerModal.open}
        onClose={() => setReaderModal({ open: false, resource: null })}
        title={readerModal.resource?.book?.title || 'Digital Reader'}
        size="xl"
      >
        {readerModal.resource && (
          <div className="space-y-6">
            {/* Simulation visual or Frame */}
            <div className="w-full aspect-[16/9] border border-white/10 rounded-2xl overflow-hidden bg-black flex flex-col items-center justify-center p-6 relative">
              {readerModal.resource.file_type === 'pdf' ? (
                <div className="text-center space-y-4">
                  <FiFileText className="text-7xl text-rose-400 mx-auto animate-pulse" />
                  <h3 className="text-white font-bold text-lg">Simulated PDF E-Book Reader</h3>
                  <p className="text-white/40 text-xs max-w-md mx-auto">
                    In a production server, this container will embed an interactive PDF rendering frame.
                  </p>
                </div>
              ) : (
                <div className="text-center space-y-4">
                  <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto border border-emerald-500/30">
                    <FiMusic className="text-3xl text-emerald-400 animate-bounce" />
                  </div>
                  <h3 className="text-white font-bold text-lg">Simulated Audio Player</h3>
                  <p className="text-white/40 text-xs">
                    In a production server, this will stream MP3 playback streams.
                  </p>
                </div>
              )}

              {/* Progress Slider */}
              <div className="absolute bottom-4 left-6 right-6 flex items-center gap-4 bg-black/60 backdrop-blur-md p-4 rounded-xl border border-white/5">
                <FiBookmark className="text-indigo-400 text-lg" />
                <span className="text-[10px] text-white/50 font-bold uppercase tracking-wider">Sync Progress</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={currentProgress}
                  onChange={(e) => handleUpdateProgress(Number(e.target.value))}
                  className="flex-1 accent-indigo-500 bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-xs font-bold text-white font-mono">{currentProgress}%</span>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/5 pt-4">
              <div className="flex items-center gap-2 text-xs text-white/50">
                <FiCheckCircle className="text-emerald-400 text-sm" />
                <span>Reading progress is saved automatically.</span>
              </div>
              <button onClick={() => setReaderModal({ open: false, resource: null })} className="btn-primary text-xs py-2">
                Done Reading
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* ── DELETE CONFIRMATION ───────────────────────────────────── */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, resource: null })}
        title="Remove Resource"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-white/70 text-sm">
            Are you sure you want to remove the digital resource file for <span className="text-rose-400 font-bold">"{deleteModal.resource?.book?.title}"</span>?
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setDeleteModal({ open: false, resource: null })} className="btn-secondary text-xs py-2">
              Cancel
            </button>
            <button onClick={() => deleteMutation.mutate(deleteModal.resource.id)} className="btn-danger text-xs py-2">
              Confirm Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
