'use client'

import { useState, useEffect, useRef, KeyboardEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import api from '../../../lib/api'

export default function ResetPasswordPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [phoneNumber, setPhoneNumber] = useState('')
  const [otp, setOtp] = useState(['', '', '', ''])
  const [newPassword, setNewPassword] = useState('')
  
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    // Get phone number saved from forgot-password page
    const savedPhone = localStorage.getItem('fi_reset_phone')
    if (!savedPhone) {
      router.push('/auth/forgot-password')
      return
    }
    setPhoneNumber(savedPhone)
  }, [])

  const handleChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return
    
    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)

    // Auto-focus next input
    if (value !== '' && index < 3) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData('text').slice(0, 4).replace(/\D/g, '')
    if (pastedData) {
      const newOtp = [...otp]
      pastedData.split('').forEach((char, i) => {
        if (i < 4) newOtp[i] = char
      })
      setOtp(newOtp)
      inputRefs.current[Math.min(pastedData.length, 3)]?.focus()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const code = otp.join('')
    if (code.length !== 4) {
      setError('Please enter the 4-digit code')
      return
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    setError('')
    try {
      await api.post('/api/auth/reset-password', { 
        phone_number: phoneNumber, 
        otp: code,
        new_password: newPassword
      })
      setSuccess(true)
      localStorage.removeItem('fi_reset_phone')
      setTimeout(() => {
        router.push('/auth/login')
      }, 2000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to reset password')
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
        {success ? (
          <div style={{ textAlign: 'center', animation: 'popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)' }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg, #22c55e, #16a34a)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px',
              boxShadow: '0 0 30px rgba(34,197,94,0.4)', fontSize: 32, color: '#fff'
            }}>
              ✓
            </div>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: '#fff', marginBottom: 8 }}>Password Reset!</h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: 24 }}>You can now log in with your new password.</p>
            <Link href="/auth/login" style={{
              display: 'block', width: '100%', padding: '16px', borderRadius: 14,
              background: 'linear-gradient(135deg, #DE7E51, #EAA57D)',
              color: '#fff', fontSize: 16, fontWeight: 700, border: 'none',
              textAlign: 'center', textDecoration: 'none', transition: 'all 0.2s',
              boxShadow: '0 10px 20px rgba(222,126,81,0.3)',
            }}>
              Go to Login
            </Link>
          </div>
        ) : (
          <>
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <div style={{
                width: 64, height: 64, borderRadius: '50%', background: 'rgba(222,126,81,0.1)',
                border: '1px solid rgba(222,126,81,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 16px', fontSize: 28, boxShadow: '0 0 20px rgba(222,126,81,0.15)',
              }}>
                🔑
              </div>
              <h1 style={{ fontSize: 24, fontWeight: 800, color: '#F7F8F8', letterSpacing: '-0.02em', marginBottom: 8 }}>Reset Password</h1>
              <p style={{ color: '#8A8E99', fontSize: 14, lineHeight: 1.5 }}>
                Enter the code sent to your phone/email and set your new password.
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

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#8A8E99', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'center' }}>
                  4-Digit Reset Code
                </label>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={el => { inputRefs.current[i] = el }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={e => handleChange(i, e.target.value)}
                      onKeyDown={e => handleKeyDown(i, e)}
                      onPaste={handlePaste}
                      disabled={loading}
                      style={{
                        width: 56, height: 64, borderRadius: 16,
                        background: 'rgba(0,0,0,0.3)', border: digit ? '1px solid #DE7E51' : '1px solid rgba(255,255,255,0.1)',
                        color: '#fff', fontSize: 24, fontWeight: 700, textAlign: 'center',
                        transition: 'all 0.2s', outline: 'none',
                        boxShadow: digit ? '0 0 15px rgba(222,126,81,0.2)' : 'none',
                      }}
                      onFocus={e => { e.currentTarget.style.borderColor = '#DE7E51'; e.currentTarget.style.background = 'rgba(222,126,81,0.05)' }}
                      onBlur={e => { if(!digit) { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.background = 'rgba(0,0,0,0.3)' } }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#8A8E99', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  New Password
                </label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 16, opacity: 0.5 }}>🔒</span>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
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
                disabled={loading || otp.join('').length !== 4 || newPassword.length < 6}
                style={{
                  width: '100%', padding: '16px', borderRadius: 14, marginTop: 8,
                  background: 'linear-gradient(135deg, #DE7E51, #EAA57D)',
                  color: '#fff', fontSize: 16, fontWeight: 700, border: 'none',
                  cursor: (loading || otp.join('').length !== 4 || newPassword.length < 6) ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
                  boxShadow: '0 10px 20px rgba(222,126,81,0.3)',
                  opacity: (loading || otp.join('').length !== 4 || newPassword.length < 6) ? 0.6 : 1,
                  display: 'flex', justifyContent: 'center', alignItems: 'center'
                }}
              >
                {loading ? (
                  <div style={{ width: 20, height: 20, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                ) : 'Reset Password'}
              </button>
            </form>
          </>
        )}
      </div>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        @keyframes popIn { 
          0% { transform: scale(0.8); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  )
}
