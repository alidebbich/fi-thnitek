'use client'

import { useState, useEffect, useRef, KeyboardEvent } from 'react'
import { useRouter } from 'next/navigation'
import api from '../../../lib/api'
import { decodeUser } from '../../../lib/auth'

export default function VerifyOTPPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [phoneNumber, setPhoneNumber] = useState('')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState(['', '', '', ''])
  const [timer, setTimer] = useState(60)
  const [canResend, setCanResend] = useState(false)
  
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    // Get user from token
    const user = decodeUser()
    if (!user) {
      router.push('/auth/login')
      return
    }
    if (user.phone_verified) {
      router.push('/search') // Already verified
      return
    }
    setPhoneNumber(user.phone_number || '')
    setEmail(user.email || '')
    
    // Automatically send OTP when page loads if we have a number or email
    const targetPhone = user.phone_number || ''
    const targetEmail = user.email || ''
    if (targetPhone || targetEmail) {
      api.post('/api/auth/send-otp', { phone_number: targetPhone, email: targetEmail }).catch(err => {
        setError(err.response?.data?.message || 'Failed to send code')
      })
    }
  }, [])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (timer > 0) {
      interval = setInterval(() => setTimer(prev => prev - 1), 1000)
    } else {
      setCanResend(true)
    }
    return () => clearInterval(interval)
  }, [timer])

  const handleResend = async () => {
    if (!canResend) return
    setCanResend(false)
    setTimer(60)
    setError('')
    try {
      await api.post('/api/auth/send-otp', { phone_number: phoneNumber, email })
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to resend code')
    }
  }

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

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    const code = otp.join('')
    if (code.length !== 4) return

    setLoading(true)
    setError('')
    try {
      const res = await api.post('/api/auth/verify-otp', { phone_number: phoneNumber, email, otp: code })
      localStorage.setItem('fi_token', res.data.token)
      window.dispatchEvent(new Event('storage'))
      setSuccess(true)
      setTimeout(() => {
        router.push('/search') // Or dashboard
      }, 1500)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid verification code')
      setOtp(['', '', '', ''])
      inputRefs.current[0]?.focus()
      setLoading(false)
    }
  }

  // Auto-submit when all digits entered
  useEffect(() => {
    if (otp.every(digit => digit !== '') && otp.join('').length === 4) {
      handleSubmit()
    }
  }, [otp])

  return (
    <div style={{
      minHeight: '100vh', background: '#050816', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '40px 20px', position: 'relative', overflow: 'hidden'
    }}>
      {/* Background blobs */}
      <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '50vw', height: '50vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(222,126,81,0.15) 0%, transparent 70%)', filter: 'blur(60px)', zIndex: 0 }} />
      <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '50vw', height: '50vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(222,126,81,0.08) 0%, transparent 70%)', filter: 'blur(60px)', zIndex: 0 }} />

      <div style={{
        position: 'relative', zIndex: 1, width: '100%', maxWidth: 420,
        background: 'rgba(20,15,12,0.6)', backdropFilter: 'blur(30px)',
        border: '1px solid rgba(255,255,255,0.08)', borderRadius: 28,
        padding: '48px 40px', boxShadow: '0 30px 60px rgba(0,0,0,0.5), inset 0 0 20px rgba(255,255,255,0.02)',
        textAlign: 'center',
      }}>
        {success ? (
          <div style={{ animation: 'popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)' }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg, #22c55e, #16a34a)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px',
              boxShadow: '0 0 30px rgba(34,197,94,0.4)', fontSize: 32, color: '#fff'
            }}>
              ✓
            </div>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: '#fff', marginBottom: 8 }}>Verified!</h2>
            <p style={{ color: 'rgba(255,255,255,0.6)' }}>Your account is now secure.</p>
          </div>
        ) : (
          <>
            <div style={{
              width: 64, height: 64, borderRadius: '50%', background: 'rgba(222,126,81,0.1)',
              border: '1px solid rgba(222,126,81,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 24px', fontSize: 28, boxShadow: '0 0 20px rgba(222,126,81,0.15)',
            }}>
              📱
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 800, color: '#F7F8F8', letterSpacing: '-0.02em', marginBottom: 12 }}>Verify Your Number</h1>
            <p style={{ color: '#8A8E99', fontSize: 14, marginBottom: 32, lineHeight: 1.5 }}>
              We've sent a 4-digit secure code to<br/>
              <strong style={{ color: '#DE7E51', letterSpacing: '0.05em' }}>{phoneNumber || email}</strong>
            </p>

            {error && (
              <div style={{
                background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
                color: '#ef4444', padding: '12px 16px', borderRadius: 12, fontSize: 13, marginBottom: 24,
                animation: 'shake 0.4s ease-in-out'
              }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 32 }}>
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

              <button
                type="submit"
                disabled={loading || otp.join('').length !== 4}
                style={{
                  width: '100%', padding: '16px', borderRadius: 14, marginBottom: 24,
                  background: 'linear-gradient(135deg, #DE7E51, #EAA57D)',
                  color: '#fff', fontSize: 16, fontWeight: 700, border: 'none',
                  cursor: (loading || otp.join('').length !== 4) ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
                  boxShadow: '0 10px 20px rgba(222,126,81,0.3)',
                  opacity: (loading || otp.join('').length !== 4) ? 0.5 : 1,
                  display: 'flex', justifyContent: 'center', alignItems: 'center'
                }}
              >
                {loading ? (
                  <div style={{ width: 20, height: 20, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                ) : 'Verify Now'}
              </button>
            </form>

            <div style={{ fontSize: 14, color: '#8A8E99' }}>
              Didn't receive the code?{' '}
              {canResend ? (
                <button onClick={handleResend} style={{ background: 'none', border: 'none', color: '#DE7E51', fontWeight: 600, cursor: 'pointer', padding: 0 }}>
                  Resend Code
                </button>
              ) : (
                <span style={{ color: 'rgba(255,255,255,0.4)', fontFamily: 'monospace' }}>
                  Resend in 0:{timer.toString().padStart(2, '0')}
                </span>
              )}
            </div>
          </>
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        @keyframes popIn { 
          0% { transform: scale(0.8); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
      `}</style>
    </div>
  )
}
