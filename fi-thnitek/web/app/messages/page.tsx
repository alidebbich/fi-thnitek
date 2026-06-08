'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { isAuthenticated } from '../../lib/auth'
import api from '../../lib/api'

interface Conversation {
  booking_id: string
  from_city: string
  to_city: string
  departure_time: string
  other_person_name: string
  other_person_avatar: string | null
  last_message: string | null
  last_message_time: string | null
}

export default function MessagesInboxPage() {
  const router = useRouter()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/auth/login?redirect=/messages')
      return
    }

    api.get('/api/messages')
      .then(res => setConversations(res.data.conversations || []))
      .catch(err => console.error('Failed to load conversations:', err))
      .finally(() => setLoading(false))
  }, [router])

  return (
    <div style={{ minHeight: '100vh', background: '#18191C', padding: '40px 20px', fontFamily: '"Inter", sans-serif' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 40 }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(222,126,81,0.1)', color: '#DE7E51', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
            ✉️
          </div>
          <div>
            <h1 style={{ color: '#F7F8F8', fontSize: 28, fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>Messages</h1>
            <p style={{ color: '#8A8E99', margin: '4px 0 0 0', fontSize: 14 }}>Your active trip conversations</p>
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid rgba(212,165,116,0.2)', borderTopColor: '#F2D8A7', animation: 'spin 1s linear infinite' }} />
          </div>
        ) : conversations.length === 0 ? (
          <div style={{ background: 'rgba(34,36,41,0.7)', borderRadius: 24, padding: 60, textAlign: 'center', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.5 }}>💬</div>
            <h2 style={{ color: '#F7F8F8', fontSize: 18, marginBottom: 8 }}>No messages yet</h2>
            <p style={{ color: '#8A8E99', fontSize: 14 }}>When you book a trip or someone books yours, your chat will appear here.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {conversations.map((conv) => (
              <Link
                key={conv.booking_id}
                href={`/chat/${conv.booking_id}`}
                style={{
                  display: 'flex', alignItems: 'center', gap: 20,
                  background: 'rgba(34,36,41,0.7)', border: '1px solid rgba(255,255,255,0.05)',
                  borderRadius: 20, padding: 20, textDecoration: 'none', transition: 'all 0.2s',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)'
                  e.currentTarget.style.borderColor = 'rgba(212,165,116,0.3)'
                  e.currentTarget.style.background = 'rgba(34,36,41,0.9)'
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'none'
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'
                  e.currentTarget.style.background = 'rgba(34,36,41,0.7)'
                }}
              >
                <div style={{ position: 'relative' }}>
                  {conv.other_person_avatar ? (
                    <img src={conv.other_person_avatar} style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover' }} alt={conv.other_person_name} />
                  ) : (
                    <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg, #DE7E51, #F2D8A7)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 20, fontWeight: 'bold' }}>
                      {conv.other_person_name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  {conv.last_message_time && new Date(conv.last_message_time) > new Date(Date.now() - 24 * 60 * 60 * 1000) && (
                    <div style={{ position: 'absolute', bottom: 0, right: 0, width: 14, height: 14, background: '#22c55e', border: '3px solid #222429', borderRadius: '50%' }} />
                  )}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <h3 style={{ color: '#F7F8F8', fontSize: 16, fontWeight: 700, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {conv.other_person_name}
                    </h3>
                    <span style={{ color: '#8A8E99', fontSize: 12 }}>
                      {conv.last_message_time ? new Date(conv.last_message_time).toLocaleDateString() : ''}
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 10, background: 'rgba(212,165,116,0.1)', color: '#F2D8A7', padding: '2px 6px', borderRadius: 6, fontWeight: 600 }}>
                      TRIP
                    </span>
                    <span style={{ color: '#F7F8F8', fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {conv.from_city} → {conv.to_city}
                    </span>
                  </div>

                  <p style={{ color: conv.last_message ? '#8A8E99' : 'rgba(255,255,255,0.2)', fontSize: 14, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {conv.last_message || 'No messages yet. Start the conversation!'}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}

      </div>
      <style dangerouslySetInnerHTML={{ __html: '@keyframes spin { to { transform: rotate(360deg); } }' }} />
    </div>
  )
}
