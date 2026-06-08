'use client'

import { useEffect, useState, useRef } from 'react'
import { useParams, useSearchParams, useRouter } from 'next/navigation'
import { io, Socket } from 'socket.io-client'
import api from '../../lib/api'
import { decodeUser, isAuthenticated, type CurrentUser } from '../../lib/auth'

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

export default function Chat() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [user, setUser] = useState<CurrentUser | null>(null)
  useEffect(() => { setUser(decodeUser()) }, [])

  const bookingId = params.booking_id as string
  const driverName = searchParams.get('driver_name') || 'Driver'

  const [messages, setMessages] = useState<any[]>([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [connected, setConnected] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const socketRef = useRef<Socket | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => { scrollToBottom() }, [messages])

  useEffect(() => {
    if (!bookingId || !isAuthenticated()) return

    api.get(`/api/messages/${bookingId}`)
      .then(res => { setMessages(res.data.messages); setLoading(false) })
      .catch(() => setLoading(false))

    socketRef.current = io(SOCKET_URL)
    socketRef.current.on('connect', () => {
      setConnected(true)
      socketRef.current?.emit('join_booking', bookingId)
    })
    socketRef.current.on('disconnect', () => setConnected(false))
    socketRef.current.on('receive_message', (msg: any) => {
      setMessages(prev => [...prev, msg])
    })

    return () => { socketRef.current?.disconnect() }
  }, [bookingId, user])

  const sendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!text.trim() || !user) return
    const content = text.trim()
    setText('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'

    const msgData = { booking_id: bookingId, sender_id: user.id, sender_name: user.full_name, content }
    try {
      await api.post('/api/messages', { booking_id: bookingId, content })
      socketRef.current?.emit('send_message', msgData)
    } catch {
      alert('Failed to send message')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  const autoResize = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px'
  }

  if (!isAuthenticated()) {
    return (
      <div style={{ minHeight: '100vh', background: '#18191C', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 48, marginBottom: 16 }}>🔒</p>
          <p style={{ color: '#F7F8F8', fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Login required</p>
          <p style={{ color: '#8A8E99', marginBottom: 24 }}>Sign in to view your chat.</p>
          <button onClick={() => router.push('/auth/login')}
            style={{ background: '#DE7E51', color: '#F7F8F8', border: 'none', borderRadius: 14, padding: '13px 28px', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>
            Sign In
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ height: 'calc(100vh - 68px)', background: '#18191C', display: 'flex', flexDirection: 'column', maxWidth: 860, margin: '0 auto' }}>

      {/* Chat header */}
      <div style={{
        background: '#222429', borderBottom: '1px solid rgba(222,126,81,0.15)',
        padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 16,
        flexShrink: 0
      }}>
        <button onClick={() => router.back()} style={{
          background: 'rgba(222,126,81,0.08)', border: '1px solid rgba(222,126,81,0.15)',
          borderRadius: 10, width: 38, height: 38, color: '#DE7E51', fontSize: 18,
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.2s', flexShrink: 0
        }}>←</button>

        {/* Driver avatar */}
        <div style={{
          width: 44, height: 44, borderRadius: '50%', background: 'rgba(222,126,81,0.15)',
          border: '2px solid rgba(222,126,81,0.3)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: 18, fontWeight: 800, color: '#DE7E51', flexShrink: 0
        }}>
          {driverName[0]?.toUpperCase()}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <h1 style={{ fontSize: 16, fontWeight: 700, color: '#F7F8F8', marginBottom: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            Chat with {driverName}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{
              width: 7, height: 7, borderRadius: '50%',
              background: connected ? '#22c55e' : '#6b7280',
              boxShadow: connected ? '0 0 6px rgba(34,197,94,0.6)' : 'none'
            }} />
            <p style={{ color: '#8A8E99', fontSize: 12 }}>
              {connected ? 'Connected' : 'Connecting…'} · Booking #{bookingId?.slice(0, 8)}
            </p>
          </div>
        </div>
      </div>

      {/* Messages area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#8A8E99' }}>
            <div style={{ width: 36, height: 36, border: '3px solid rgba(222,126,81,0.15)', borderTop: '3px solid #DE7E51', borderRadius: '50%', animation: 'spin-slow 0.8s linear infinite', margin: '0 auto 16px' }} />
            <p style={{ fontSize: 14 }}>Loading messages…</p>
          </div>
        ) : messages.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <p style={{ fontSize: 48, marginBottom: 16 }}>💬</p>
            <p style={{ color: '#F7F8F8', fontSize: 17, fontWeight: 700, marginBottom: 8 }}>No messages yet</p>
            <p style={{ color: '#8A8E99', fontSize: 14 }}>Send a message to start the conversation!</p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isMe = msg.sender_id === user?.id
            const time = new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            return (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
                {!isMe && (
                  <span style={{ color: '#8A8E99', fontSize: 11, fontWeight: 600, marginBottom: 4, marginLeft: 4 }}>
                    {msg.sender_name}
                  </span>
                )}
                <div style={{
                  maxWidth: '72%', padding: '12px 18px', borderRadius: 20,
                  borderBottomRightRadius: isMe ? 4 : 20,
                  borderBottomLeftRadius: isMe ? 20 : 4,
                  background: isMe
                    ? 'linear-gradient(135deg, #DE7E51, #EAA57D)'
                    : 'rgba(37,31,25,0.9)',
                  border: isMe ? 'none' : '1px solid rgba(222,126,81,0.12)',
                  boxShadow: isMe ? '0 4px 14px rgba(222,126,81,0.25)' : 'none'
                }}>
                  <p style={{ color: '#F7F8F8', fontSize: 15, lineHeight: 1.5, wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>
                    {msg.content}
                  </p>
                </div>
                <span style={{ color: '#6b7280', fontSize: 10, marginTop: 4, marginLeft: isMe ? 0 : 4, marginRight: isMe ? 4 : 0 }}>
                  {time}
                </span>
              </div>
            )
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div style={{
        background: '#222429', borderTop: '1px solid rgba(222,126,81,0.12)',
        padding: '16px 20px', flexShrink: 0
      }}>
        <form onSubmit={sendMessage} style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
          <textarea
            ref={textareaRef}
            value={text}
            onChange={autoResize}
            onKeyDown={handleKeyDown}
            placeholder="Type a message… (Enter to send)"
            rows={1}
            style={{
              flex: 1, background: '#18191C', color: '#F7F8F8',
              border: '1.5px solid rgba(222,126,81,0.2)',
              borderRadius: 16, padding: '12px 18px', fontSize: 15,
              outline: 'none', resize: 'none', minHeight: 48, maxHeight: 128,
              lineHeight: 1.5, fontFamily: 'inherit', transition: 'border-color 0.2s'
            }}
            onFocus={e => e.target.style.borderColor = '#DE7E51'}
            onBlur={e => e.target.style.borderColor = 'rgba(222,126,81,0.2)'}
          />
          <button
            type="submit"
            disabled={!text.trim()}
            style={{
              width: 48, height: 48, borderRadius: 14, flexShrink: 0,
              background: text.trim() ? '#DE7E51' : 'rgba(222,126,81,0.15)',
              border: 'none', color: '#F7F8F8', fontSize: 20,
              cursor: text.trim() ? 'pointer' : 'not-allowed',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s',
              boxShadow: text.trim() ? '0 4px 14px rgba(222,126,81,0.35)' : 'none'
            }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
              <path d="M3.478 2.404a.75.75 0 00-.926.941l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.404z" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  )
}
