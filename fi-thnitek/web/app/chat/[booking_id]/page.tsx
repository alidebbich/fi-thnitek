'use client'

import { useEffect, useState, useRef } from 'react'
import { useParams, useSearchParams, useRouter } from 'next/navigation'
import { io, Socket } from 'socket.io-client'
import api from '../../../lib/api'
import { decodeUser, isAuthenticated, type CurrentUser } from '../../../lib/auth'

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

interface Message {
  sender_id: string
  sender_name: string
  content: string
  created_at: string
}

export default function ChatPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()

  // Decode user from JWT — no context needed
  const [user, setUser] = useState<CurrentUser | null>(null)
  useEffect(() => {
    setUser(decodeUser())
  }, [])

  const bookingId = params.booking_id as string
  const driverName = searchParams.get('driver_name') || 'Driver'

  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [connected, setConnected] = useState(false)
  const [sending, setSending] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const socketRef = useRef<Socket | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  useEffect(() => { scrollToBottom() }, [messages])

  useEffect(() => {
    if (!bookingId || !isAuthenticated()) return

    api.get(`/api/messages/${bookingId}`)
      .then(res => { setMessages(res.data.messages || []); setLoading(false) })
      .catch(() => setLoading(false))

    socketRef.current = io(SOCKET_URL)
    socketRef.current.on('connect', () => {
      setConnected(true)
      socketRef.current?.emit('join_booking', bookingId)
    })
    socketRef.current.on('disconnect', () => setConnected(false))
    socketRef.current.on('receive_message', (msg: Message) => {
      setMessages(prev => [...prev, msg])
    })

    return () => { socketRef.current?.disconnect() }
  }, [bookingId])

  const sendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!text.trim() || !user || sending) return
    const content = text.trim()
    setText('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
    setSending(true)

    const msgData: Message = {
      sender_id: user.id,
      sender_name: user.full_name,
      content,
      created_at: new Date().toISOString(),
    }

    // Optimistic update
    setMessages(prev => [...prev, msgData])

    try {
      await api.post('/api/messages', { booking_id: bookingId, content })
      socketRef.current?.emit('send_message', { ...msgData, booking_id: bookingId })
    } catch {
      alert('Failed to send message')
    }
    setSending(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  const autoResize = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = Math.min(e.target.scrollHeight, 140) + 'px'
  }

  /* ── Not logged in ── */
  if (!isAuthenticated()) {
    return (
      <div style={{ minHeight: '100vh', background: '#18191C', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', maxWidth: 360 }}>
          <div style={{ fontSize: 56, marginBottom: 20 }}>🔒</div>
          <p style={{ color: '#F7F8F8', fontSize: 20, fontWeight: 700, marginBottom: 10 }}>Login required</p>
          <p style={{ color: '#8A8E99', fontSize: 15, marginBottom: 28 }}>Sign in to view your chat.</p>
          <button
            onClick={() => router.push(`/auth/login?redirect=/chat/${bookingId}`)}
            className="btn-primary"
            style={{ fontSize: 15, padding: '14px 28px' }}
          >
            Sign In
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ height: 'calc(100vh - 68px)', background: '#18191C', display: 'flex', flexDirection: 'column', maxWidth: 920, margin: '0 auto', position: 'relative' }}>

      {/* Ambient glow */}
      <div style={{ position: 'absolute', top: 0, right: 0, width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(222,126,81,0.05), transparent)', pointerEvents: 'none' }} />

      {/* ── HEADER ── */}
      <div style={{
        background: 'rgba(34,36,41,0.97)', borderBottom: '1px solid rgba(222,126,81,0.15)',
        padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0,
        backdropFilter: 'blur(20px)', zIndex: 10,
      }}>
        <button
          onClick={() => router.back()}
          style={{
            background: 'rgba(222,126,81,0.08)', border: '1px solid rgba(222,126,81,0.18)',
            borderRadius: 12, width: 40, height: 40, color: '#DE7E51', fontSize: 18,
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.2s', flexShrink: 0,
          }}
          onMouseOver={e => (e.currentTarget.style.background = 'rgba(222,126,81,0.16)')}
          onMouseOut={e => (e.currentTarget.style.background = 'rgba(222,126,81,0.08)')}
        >←</button>

        {/* Avatar */}
        <div style={{
          width: 46, height: 46, borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(222,126,81,0.3), rgba(222,126,81,0.1))',
          border: '2px solid rgba(222,126,81,0.35)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18, fontWeight: 900, color: '#DE7E51', flexShrink: 0,
        }}>
          {driverName[0]?.toUpperCase()}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <h1 style={{ fontSize: 16, fontWeight: 700, color: '#F7F8F8', marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {driverName}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <div style={{
              width: 8, height: 8, borderRadius: '50%',
              background: connected ? '#22c55e' : '#6b7280',
              boxShadow: connected ? '0 0 8px rgba(34,197,94,0.7)' : 'none',
              transition: 'all 0.3s',
            }} />
            <p style={{ color: '#8A8E99', fontSize: 12 }}>
              {connected ? 'Connected' : 'Connecting…'} · Booking #{bookingId?.slice(0, 8)}
            </p>
          </div>
        </div>

        <div style={{
          background: 'rgba(222,126,81,0.08)', border: '1px solid rgba(222,126,81,0.18)',
          borderRadius: 12, padding: '6px 14px',
          display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0,
        }}>
          <span style={{ fontSize: 14 }}>💬</span>
          <span style={{ color: '#8A8E99', fontSize: 12, fontWeight: 600 }}>Live Chat</span>
        </div>
      </div>

      {/* ── MESSAGES ── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '28px 24px', display: 'flex', flexDirection: 'column', gap: 18 }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div style={{ width: 40, height: 40, border: '3px solid rgba(222,126,81,0.15)', borderTop: '3px solid #DE7E51', borderRadius: '50%', animation: 'spin-slow 0.8s linear infinite', margin: '0 auto 18px' }} />
            <p style={{ color: '#8A8E99', fontSize: 14 }}>Loading messages…</p>
          </div>
        ) : messages.length === 0 ? (
          <div style={{ textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: 56, marginBottom: 20 }}>💬</div>
            <p style={{ color: '#F7F8F8', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>No messages yet</p>
            <p style={{ color: '#8A8E99', fontSize: 14 }}>Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isMe = msg.sender_id === user?.id
            const time = new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            const showSender = !isMe && (idx === 0 || messages[idx - 1]?.sender_id !== msg.sender_id)

            return (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
                {showSender && (
                  <span style={{ color: '#8A8E99', fontSize: 11, fontWeight: 600, marginBottom: 5, marginLeft: 4 }}>
                    {msg.sender_name}
                  </span>
                )}
                <div style={{
                  maxWidth: '68%', padding: '13px 20px', borderRadius: 22,
                  borderBottomRightRadius: isMe ? 5 : 22,
                  borderBottomLeftRadius: isMe ? 22 : 5,
                  background: isMe
                    ? 'linear-gradient(135deg, #DE7E51 0%, #EAA57D 100%)'
                    : 'rgba(37,31,25,0.95)',
                  border: isMe ? 'none' : '1px solid rgba(222,126,81,0.12)',
                  boxShadow: isMe ? '0 4px 20px rgba(222,126,81,0.3)' : '0 2px 10px rgba(0,0,0,0.2)',
                }}>
                  <p style={{ color: '#F7F8F8', fontSize: 15, lineHeight: 1.55, wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>
                    {msg.content}
                  </p>
                </div>
                <span style={{ color: '#4b5563', fontSize: 10, marginTop: 5, marginLeft: isMe ? 0 : 6, marginRight: isMe ? 6 : 0 }}>
                  {time}
                </span>
              </div>
            )
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* ── INPUT ── */}
      <div style={{
        background: 'rgba(34,36,41,0.97)', borderTop: '1px solid rgba(222,126,81,0.12)',
        padding: '16px 20px', flexShrink: 0, backdropFilter: 'blur(20px)',
      }}>
        <form onSubmit={sendMessage} style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
          <textarea
            ref={textareaRef}
            value={text}
            onChange={autoResize}
            onKeyDown={handleKeyDown}
            placeholder="Type a message… (Enter to send, Shift+Enter for new line)"
            rows={1}
            style={{
              flex: 1, background: '#18191C', color: '#F7F8F8',
              border: '1.5px solid rgba(222,126,81,0.2)', borderRadius: 18,
              padding: '13px 20px', fontSize: 15, outline: 'none',
              resize: 'none', minHeight: 50, maxHeight: 140, lineHeight: 1.5,
              fontFamily: 'inherit', transition: 'border-color 0.2s',
            }}
            onFocus={e => e.target.style.borderColor = '#DE7E51'}
            onBlur={e => e.target.style.borderColor = 'rgba(222,126,81,0.2)'}
          />
          <button
            type="submit"
            disabled={!text.trim() || sending}
            style={{
              width: 50, height: 50, borderRadius: 16, flexShrink: 0,
              background: text.trim() && !sending ? '#DE7E51' : 'rgba(222,126,81,0.12)',
              border: 'none', color: '#F7F8F8', fontSize: 20,
              cursor: text.trim() && !sending ? 'pointer' : 'not-allowed',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s',
              boxShadow: text.trim() && !sending ? '0 6px 20px rgba(222,126,81,0.4)' : 'none',
            }}
          >
            {sending ? (
              <div style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', borderRadius: '50%', animation: 'spin-slow 0.8s linear infinite' }} />
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                <path d="M3.478 2.404a.75.75 0 00-.926.941l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.404z" />
              </svg>
            )}
          </button>
        </form>
        <p style={{ color: '#374151', fontSize: 11, marginTop: 8, textAlign: 'center' }}>
          Messages are visible to both parties
        </p>
      </div>
    </div>
  )
}
