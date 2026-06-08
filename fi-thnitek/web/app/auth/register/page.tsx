'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import api from '../../../lib/api'

export default function RegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ full_name: '', email: '', password: '', phone_number: '' })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await api.post('/api/auth/register', form)
      localStorage.setItem('fi_token', res.data.token)
      window.dispatchEvent(new Event('storage'))
      
      // Auto-trigger OTP send
      await api.post('/api/auth/send-otp', { phone_number: form.phone_number, email: form.email }, {
        headers: { Authorization: `Bearer ${res.data.token}` }
      })

      router.push('/auth/verify')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed')
      setLoading(false)
    }
  }

  const handleGoogleAuth = () => {
    if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) {
      setError('Google Sign-In is not configured. Please contact support.')
      return
    }
    const redirectUri = process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI || `${window.location.origin}/auth/google-callback`
    const scope = 'openid email profile'
    window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&response_type=token` +
      `&scope=${encodeURIComponent(scope)}` +
      `&include_granted_scopes=true` +
      `&prompt=select_account`
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#050816', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '40px 20px', position: 'relative', overflow: 'hidden'
    }}>
      {/* Background blobs */}
      <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '50vw', height: '50vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(222,126,81,0.15) 0%, transparent 70%)', filter: 'blur(60px)', zIndex: 0 }} />
      <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '50vw', height: '50vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,245,255,0.1) 0%, transparent 70%)', filter: 'blur(60px)', zIndex: 0 }} />

      <div style={{
        position: 'relative', zIndex: 1, width: '100%', maxWidth: 440,
        background: 'rgba(20,15,12,0.6)', backdropFilter: 'blur(30px)',
        border: '1px solid rgba(255,255,255,0.08)', borderRadius: 28,
        padding: '40px', boxShadow: '0 30px 60px rgba(0,0,0,0.5), inset 0 0 20px rgba(255,255,255,0.02)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 40, marginBottom: 12, filter: 'drop-shadow(0 0 10px rgba(222,126,81,0.4))' }}>⚡</div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#F7F8F8', letterSpacing: '-0.02em', marginBottom: 8 }}>Join the Movement</h1>
          <p style={{ color: '#8A8E99', fontSize: 14 }}>Create your Fi Thnitek account</p>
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
          {[
            { name: 'full_name', type: 'text', label: 'Full Name', placeholder: 'Ahmed Ben Salah', icon: '👤' },
            { name: 'email', type: 'email', label: 'Email Address', placeholder: 'ahmed@example.com', icon: '✉️' },
            { name: 'phone_number', type: 'tel', label: 'Phone Number', placeholder: '+216 2X XXX XXX', icon: '📱' },
            { name: 'password', type: 'password', label: 'Password', placeholder: '••••••••', icon: '🔒' },
          ].map(field => (
            <div key={field.name}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#8A8E99', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {field.label}
              </label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 16, opacity: 0.5 }}>{field.icon}</span>
                <input
                  type={field.type}
                  required
                  placeholder={field.placeholder}
                  value={(form as any)[field.name]}
                  onChange={e => setForm({ ...form, [field.name]: e.target.value })}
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
          ))}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '16px', borderRadius: 14, marginTop: 8,
              background: 'linear-gradient(135deg, #DE7E51, #EAA57D)',
              color: '#fff', fontSize: 16, fontWeight: 700, border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
              boxShadow: '0 10px 20px rgba(222,126,81,0.3)',
              display: 'flex', justifyContent: 'center', alignItems: 'center'
            }}
            onMouseOver={e => { if (!loading) e.currentTarget.style.transform = 'translateY(-2px)' }}
            onMouseOut={e => { if (!loading) e.currentTarget.style.transform = 'none' }}
          >
            {loading ? (
              <div style={{ width: 20, height: 20, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            ) : 'Create Account'}
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, margin: '24px 0' }}>
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>OR</span>
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
        </div>

        <button
          onClick={handleGoogleAuth}
          style={{
            width: '100%', padding: '14px', borderRadius: 14,
            background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
            color: '#fff', fontSize: 15, fontWeight: 600, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
            transition: 'all 0.2s'
          }}
          onMouseOver={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)' }}
          onMouseOut={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)' }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Continue with Google
        </button>

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: '#8A8E99' }}>
          Already have an account?{' '}
          <Link href="/auth/login" style={{ color: '#DE7E51', fontWeight: 600, textDecoration: 'none' }}>
            Log In
          </Link>
        </p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
