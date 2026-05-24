import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  withCredentials: true,
})

// Request interceptor — attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor — handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api

// ─── API helpers ─────────────────────────────────────────────────────────────
export const authApi = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  updateProfile: (data) => api.post('/auth/profile', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  changePassword: (data) => api.post('/auth/change-password', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
}

export const booksApi = {
  getAll: (params) => api.get('/books', { params }),
  getOne: (id) => api.get(`/books/${id}`),
  create: (data) => api.post('/books', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, data) => api.post(`/books/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/books/${id}`),
  search: (q) => api.get('/books/search', { params: { q } }),
  popular: () => api.get('/books/popular'),
  toggleFavorite: (id) => api.post(`/books/${id}/favorite`),
  getFavorites: () => api.get('/books/favorites'),
}

export const categoriesApi = {
  getAll: (params) => api.get('/categories', { params }),
  getOne: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
}

export const borrowingsApi = {
  getAll: (params) => api.get('/borrowings', { params }),
  myBorrowings: (params) => api.get('/borrowings/my', { params }),
  borrow: (data) => api.post('/borrowings/borrow', data),
  returnBook: (id) => api.put(`/borrowings/${id}/return`),
  updateOverdue: () => api.post('/borrowings/update-overdue'),
}

export const reservationsApi = {
  getAll: (params) => api.get('/reservations', { params }),
  reserve: (data) => api.post('/reservations', data),
  cancel: (id) => api.put(`/reservations/${id}/cancel`),
}

export const analyticsApi = {
  dashboard: () => api.get('/analytics/dashboard'),
  monthlyBorrowings: (year) => api.get('/analytics/monthly-borrowings', { params: { year } }),
  categoryDistribution: () => api.get('/analytics/category-distribution'),
  topBorrowers: () => api.get('/analytics/top-borrowers'),
  fineStats: () => api.get('/analytics/fine-stats'),
  summary: () => api.get('/analytics/summary'),
}

export const notificationsApi = {
  getAll: (params) => api.get('/notifications', { params }),
  unreadCount: () => api.get('/notifications/unread-count'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.post('/notifications/mark-all-read'),
  delete: (id) => api.delete(`/notifications/${id}`),
}

export const usersApi = {
  getAll: (params) => api.get('/users', { params }),
  getOne: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  toggleStatus: (id) => api.patch(`/users/${id}/toggle-status`),
}

export const digitalApi = {
  getAll: (params) => api.get('/digital-resources', { params }),
  getOne: (id) => api.get(`/digital-resources/${id}`),
  upload: (data) => api.post('/digital-resources', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/digital-resources/${id}`),
  getProgress: (id) => api.get(`/digital-resources/${id}/progress`),
  updateProgress: (id, data) => api.put(`/digital-resources/${id}/progress`, data),
}
