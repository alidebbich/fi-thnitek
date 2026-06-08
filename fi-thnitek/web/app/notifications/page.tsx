'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { notificationService } from '../../lib/api'

type Notification = {
  id: string
  user_id: string
  type: string
  message: string
  related_id: string | null
  is_read: boolean
  created_at: string
}

export default function NotificationsPage() {
  const router = useRouter()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    try {
      const data = await notificationService.getAll()
      setNotifications(data)
    } catch (error) {
      console.error('Failed to fetch notifications', error)
    } finally {
      setLoading(false)
    }
  }

  const handleMarkAsRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      await notificationService.markAsRead(id)
      setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n))
    } catch (error) {
      console.error('Failed to mark as read', error)
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead()
      setNotifications(notifications.map(n => ({ ...n, is_read: true })))
    } catch (error) {
      console.error('Failed to mark all as read', error)
    }
  }

  const handleClick = async (notification: Notification) => {
    if (!notification.is_read) {
      await notificationService.markAsRead(notification.id)
      setNotifications(notifications.map(n => n.id === notification.id ? { ...n, is_read: true } : n))
    }
    
    if (notification.type === 'new_message' && notification.related_id) {
      router.push(`/chat/${notification.related_id}`)
    } else if (notification.type === 'booking_request' || notification.type === 'booking_status') {
      router.push(`/bookings`)
    }
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'new_message': return '💬'
      case 'booking_request': return '📅'
      case 'booking_status': return '✅'
      default: return '🔔'
    }
  }

  if (loading) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 40, height: 40, border: '4px solid rgba(222,126,81,0.3)', borderTopColor: '#DE7E51', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <style>{`@keyframes spin { 100% { transform: rotate(360deg) } }`}</style>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 800, margin: '40px auto', padding: '0 20px', minHeight: '80vh' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 30 }}>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: '#F7F8F8', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span>🔔</span> Notifications
        </h1>
        {notifications.some(n => !n.is_read) && (
          <button
            onClick={handleMarkAllAsRead}
            style={{
              padding: '10px 20px', borderRadius: 14, background: 'rgba(222,126,81,0.1)',
              color: '#DE7E51', fontSize: 14, fontWeight: 700, border: '1px solid rgba(222,126,81,0.3)',
              cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 8
            }}
            onMouseOver={e => { e.currentTarget.style.background = 'rgba(222,126,81,0.2)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
            onMouseOut={e => { e.currentTarget.style.background = 'rgba(222,126,81,0.1)'; e.currentTarget.style.transform = 'none' }}
          >
            <span>✓</span> Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div style={{
          padding: '60px 40px', textAlign: 'center', background: 'rgba(34,36,41,0.5)',
          borderRadius: 24, border: '1px solid rgba(222,126,81,0.1)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16
        }}>
          <span style={{ fontSize: 48, filter: 'grayscale(1)', opacity: 0.5 }}>📭</span>
          <div>
            <h3 style={{ fontSize: 20, color: '#F7F8F8', fontWeight: 700, marginBottom: 8 }}>You're all caught up!</h3>
            <p style={{ color: '#8A8E99', fontSize: 15 }}>No new notifications at this time.</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {notifications.map(notification => (
            <div
              key={notification.id}
              onClick={() => handleClick(notification)}
              style={{
                position: 'relative', overflow: 'hidden', padding: '20px 24px', borderRadius: 20,
                background: notification.is_read ? 'rgba(34,36,41,0.6)' : 'rgba(222,126,81,0.08)',
                border: notification.is_read ? '1px solid rgba(222,126,81,0.08)' : '1px solid rgba(222,126,81,0.3)',
                display: 'flex', alignItems: 'flex-start', gap: 20, cursor: 'pointer',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: notification.is_read ? 'none' : '0 8px 32px rgba(222,126,81,0.08)'
              }}
              onMouseOver={e => {
                e.currentTarget.style.transform = 'scale(1.01) translateY(-2px)'
                e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.4)'
              }}
              onMouseOut={e => {
                e.currentTarget.style.transform = 'none'
                e.currentTarget.style.boxShadow = notification.is_read ? 'none' : '0 8px 32px rgba(222,126,81,0.08)'
              }}
            >
              {/* Unread indicator bar */}
              {!notification.is_read && (
                <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: 4, background: '#DE7E51', boxShadow: '0 0 12px #DE7E51' }} />
              )}
              
              <div style={{
                width: 48, height: 48, borderRadius: 16, flexShrink: 0,
                background: notification.is_read ? 'rgba(255,255,255,0.03)' : 'rgba(222,126,81,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24,
                boxShadow: notification.is_read ? 'none' : 'inset 0 2px 10px rgba(255,255,255,0.1)'
              }}>
                {getIcon(notification.type)}
              </div>
              
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 2 }}>
                <p style={{
                  color: notification.is_read ? '#D0C8C3' : '#F7F8F8',
                  fontSize: 16, fontWeight: notification.is_read ? 500 : 700,
                  lineHeight: 1.4, letterSpacing: '-0.01em'
                }}>
                  {notification.message}
                </p>
                <p style={{ color: '#8A8E99', fontSize: 13, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span>🕒</span> {new Date(notification.created_at).toLocaleString(undefined, {
                    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                  })}
                </p>
              </div>

              {!notification.is_read && (
                <button
                  onClick={(e) => handleMarkAsRead(notification.id, e)}
                  style={{
                    width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.05)',
                    border: 'none', color: '#8A8E99', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.2s'
                  }}
                  title="Mark as read"
                  onMouseOver={e => { e.currentTarget.style.background = 'rgba(222,126,81,0.2)'; e.currentTarget.style.color = '#DE7E51' }}
                  onMouseOut={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#8A8E99' }}
                >
                  ✓
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
