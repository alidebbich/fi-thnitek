'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import api from '../../../lib/api'

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [identifier, setIdentifier] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    // Simple check if it's an email or phone number
    const isEmail = identifier.includes('@')
    const payload = isEmail ? { email: identifier } : { phone_number: identifier }

    try {
      const res = await api.post('/api/auth/forgot-password', payload)
      // Save phone number to use in reset page
      localStorage.setItem('fi_reset_phone', res.data.phone_number)
      router.push('/auth/reset-password')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send reset code')
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#050816', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '40px 20px', position: 'relative', overflow: 'hidden'
    }}>
      {/* Background blobs */}
      <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '50vw', height: '50vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(222,126,81,0.15) 0%, transparent 70%)', filter: 'blur(60px)', zIndex: 0 }} />
      <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '50vw', height: '50vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(222,126,81,0.08) 0%, transparent 70%)', filter: 'blur(60px)', zIndex: 0 }} />

      <div style={{
        position: 'relative', zIndex: 1, width: '100%', maxWidth: 440,
        background: 'rgba(20,15,12,0.6)', backdropFilter: 'blur(30px)',
        border: '1px solid rgba(255,255,255,0.08)', borderRadius: 28,
        padding: '40px', boxShadow: '0 30px 60px rgba(0,0,0,0.5), inset 0 0 20px rgba(255,255,255,0.02)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%', background: 'rgba(222,126,81,0.1)',
            border: '1px solid rgba(222,126,81,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px', fontSize: 28, boxShadow: '0 0 20px rgba(222,126,81,0.15)',
          }}>
            🔐
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#F7F8F8', letterSpacing: '-0.02em', marginBottom: 8 }}>Forgot Password</h1>
          <p style={{ color: '#8A8E99', fontSize: 14, lineHeight: 1.5 }}>
            Enter your email or phone number and we'll send you a code to reset your password.
          </p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
            color: '#ef4444', padding: '12px 16px', borderRadius: 12, fontSize: 13, marginBottom: 20,
            display: 'flex', alignItems: 'center', gap: 10
          }}>
            <span>⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#8A8E99', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Email or Phone
            </label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 16, opacity: 0.5 }}>📱</span>
              <input
                type="text"
                required
                placeholder="ahmed@example.com or +216..."
                value={identifier}
                onChange={e => setIdentifier(e.target.value)}
                style={{
                  width: '100%', padding: '14px 14px 14px 44px',
                  background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 14, color: '#fff', fontSize: 15,
                  transition: 'all 0.2s', outline: 'none',
                }}
                onFocus={e => { e.currentTarget.style.borderColor = '#DE7E51'; e.currentTarget.style.background = 'rgba(222,126,81,0.05)' }}
                onBlur={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.background = 'rgba(0,0,0,0.2)' }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !identifier}
            style={{
              width: '100%', padding: '16px', borderRadius: 14, marginTop: 8,
              background: 'linear-gradient(135deg, #DE7E51, #EAA57D)',
              color: '#fff', fontSize: 16, fontWeight: 700, border: 'none',
              cursor: (loading || !identifier) ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
              boxShadow: '0 10px 20px rgba(222,126,81,0.3)',
              opacity: (loading || !identifier) ? 0.6 : 1,
              display: 'flex', justifyContent: 'center', alignItems: 'center'
            }}
          >
            {loading ? (
              <div style={{ width: 20, height: 20, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            ) : 'Send Reset Code'}
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, margin: '24px 0' }}>
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>OR</span>
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
        </div>

        <Link href="/auth/login" style={{
          display: 'block', width: '100%', padding: '14px', borderRadius: 14,
          background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
          color: '#fff', fontSize: 15, fontWeight: 600, cursor: 'pointer',
          textAlign: 'center', textDecoration: 'none', transition: 'all 0.2s'
        }}
        onMouseOver={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)' }}
        onMouseOut={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)' }}
        >
          Return to Login
        </Link>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
