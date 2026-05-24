import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { useAuth } from '@/context/AuthContext'
import DataTable from '@/components/ui/DataTable'
import Modal from '@/components/ui/Modal'
import { usersApi } from '@/api/axios'
import { FiUsers, FiPlus, FiEdit2, FiTrash2, FiToggleLeft, FiToggleRight, FiShield } from 'react-icons/fi'
import { format } from 'date-fns'

const roleColors = {
  admin: 'bg-rose-500/20 text-rose-400',
  librarian: 'bg-amber-500/20 text-amber-400',
  student: 'bg-emerald-500/20 text-emerald-400',
}

export default function UserManagement() {
  const { isAdmin } = useAuth()
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [modalUser, setModalUser] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', phone: '', student_id: '', department: '' })

  const { data, isLoading } = useQuery({
    queryKey: ['users', page, search, roleFilter],
    queryFn: () => usersApi.getAll({ page, search: search || undefined, role: roleFilter || undefined }).then(r => r.data),
    enabled: isAdmin,
  })

  const createMutation = useMutation({
    mutationFn: (data) => modalUser?.id ? usersApi.update(modalUser.id, data) : usersApi.create(data),
    onSuccess: () => {
      toast.success(modalUser?.id ? 'User updated' : 'User created')
      qc.invalidateQueries({ queryKey: ['users'] })
      setModalUser(null)
      setForm({ name: '', email: '', password: '', role: 'student', phone: '', student_id: '', department: '' })
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => usersApi.delete(id),
    onSuccess: () => {
      toast.success('User deleted')
      qc.invalidateQueries({ queryKey: ['users'] })
      setDeleteId(null)
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete'),
  })

  const toggleMutation = useMutation({
    mutationFn: (id) => usersApi.toggleStatus(id),
    onSuccess: () => {
      toast.success('Status updated')
      qc.invalidateQueries({ queryKey: ['users'] })
    },
  })

  const openEdit = (user) => {
    setModalUser(user)
    setForm({ name: user.name, email: user.email, password: '', role: user.role, phone: user.phone || '', student_id: user.student_id || '', department: user.department || '' })
  }

  const openCreate = () => {
    setModalUser({})
    setForm({ name: '', email: '', password: '', role: 'student', phone: '', student_id: '', department: '' })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const payload = { ...form }
    if (!payload.password) delete payload.password
    createMutation.mutate(payload)
  }

  const users = data?.data?.data || []
  const pagination = data?.data

  const columns = [
    {
      key: 'name',
      label: 'User',
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <img src={row.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(row.name)}&background=6366f1&color=fff&size=64`}
            className="w-8 h-8 rounded-lg object-cover" alt="" />
          <div>
            <p className="text-sm font-medium text-white/90">{row.name}</p>
            <p className="text-xs text-white/40">{row.email}</p>
          </div>
        </div>
      )
    },
    {
      key: 'role',
      label: 'Role',
      render: (v) => <span className={`badge text-xs px-2 py-0.5 ${roleColors[v]}`}>{v}</span>
    },
    { key: 'student_id', label: 'ID', render: (v) => v || '—' },
    { key: 'department', label: 'Department', render: (v) => v || '—' },
    {
      key: 'is_active',
      label: 'Status',
      render: (v) => (
        <span className={`badge text-xs px-2 py-0.5 ${v ? 'status-active' : 'status-cancelled'}`}>
          {v ? 'Active' : 'Inactive'}
        </span>
      )
    },
    {
      key: 'created_at',
      label: 'Joined',
      sortable: true,
      render: (v) => v ? format(new Date(v), 'MMM d, yyyy') : '—'
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <button onClick={() => openEdit(row)}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white/40 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all">
            <FiEdit2 className="text-xs" />
          </button>
          <button onClick={() => toggleMutation.mutate(row.id)}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all
              ${row.is_active ? 'text-emerald-400 hover:bg-emerald-500/10' : 'text-white/30 hover:bg-white/5'}`}>
            {row.is_active ? <FiToggleRight /> : <FiToggleLeft />}
          </button>
          <button onClick={() => setDeleteId(row.id)}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white/40 hover:text-rose-400 hover:bg-rose-500/10 transition-all">
            <FiTrash2 className="text-xs" />
          </button>
        </div>
      )
    },
  ]

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <FiShield className="text-4xl text-rose-400 mx-auto mb-3" />
          <p className="text-white/50">Admin access required</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">User Management</h1>
            <p className="text-sm text-white/40 mt-0.5">Manage all users, roles, and permissions</p>
          </div>
          <button onClick={openCreate} className="btn-primary">
            <FiPlus /> Add User
          </button>
        </div>

        {/* Filters */}
        <div className="glass-card p-4 flex flex-wrap items-center gap-3">
          <input className="input-dark h-9 max-w-xs text-sm" placeholder="Search users..."
            value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
          <select value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(1) }}
            className="input-dark h-9 w-36 text-sm">
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="librarian">Librarian</option>
            <option value="student">Student</option>
          </select>
        </div>

        <DataTable columns={columns} data={users} loading={isLoading} pagination={pagination} onPageChange={setPage} />
      </div>

      {/* Create/Edit Modal */}
      <Modal isOpen={!!modalUser} onClose={() => setModalUser(null)}
        title={modalUser?.id ? 'Edit User' : 'Create User'} size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-white/50 mb-1 block">Full Name *</label>
              <input className="input-dark" placeholder="John Doe" required
                value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-white/50 mb-1 block">Email *</label>
              <input className="input-dark" type="email" placeholder="user@email.com" required
                value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-white/50 mb-1 block">Role *</label>
              <select className="input-dark" value={form.role}
                onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                <option value="student">Student</option>
                <option value="librarian">Librarian</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-white/50 mb-1 block">
                Password {modalUser?.id ? '(leave blank to keep)' : '*'}
              </label>
              <input className="input-dark" type="password" placeholder="••••••••"
                required={!modalUser?.id}
                value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-white/50 mb-1 block">Student ID</label>
              <input className="input-dark" placeholder="STU001"
                value={form.student_id} onChange={e => setForm(f => ({ ...f, student_id: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-white/50 mb-1 block">Department</label>
              <input className="input-dark" placeholder="Computer Science"
                value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="text-xs text-white/50 mb-1 block">Phone</label>
            <input className="input-dark" placeholder="+1-555-0100"
              value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalUser(null)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={createMutation.isPending} className="btn-primary flex-1">
              {createMutation.isPending ? 'Saving...' : (modalUser?.id ? 'Update User' : 'Create User')}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete User" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-white/60">Are you sure? This will permanently delete this user account.</p>
          <div className="flex gap-3">
            <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={() => deleteMutation.mutate(deleteId)} disabled={deleteMutation.isPending}
              className="btn-danger flex-1">
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  )
}
