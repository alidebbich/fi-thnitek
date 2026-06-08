import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000'

const api = axios.create({ baseURL: API_URL })

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('fi_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const notificationService = {
  getAll: () => api.get('/api/notifications').then((res) => res.data.notifications),
  getUnreadCount: () => api.get('/api/notifications/unread-count').then((res) => res.data.unread_count),
  markAsRead: (id: string) => api.patch(`/api/notifications/${id}/read`).then((res) => res.data.notification),
  markAllAsRead: () => api.patch('/api/notifications/read-all').then((res) => res.data),
}

export default api
