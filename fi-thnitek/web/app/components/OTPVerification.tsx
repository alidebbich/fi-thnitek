'use client'

import { useState, useRef, useEffect } from 'react'
import api from '../../lib/api'
import { setToken } from '../../lib/auth'

interface OTPVerificationProps {
  phoneNumber: string
  onSuccess: (token: string) => void
  devOtp?: string
}

export default function OTPVerification({ phoneNumber, onSuccess, devOtp }: OTPVerificationProps) {
  const [digits, setDigits] = useState(['', '', '', ''])
  const [fullName, setFullName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ]

  useEffect(() => { inputRefs[0].current?.focus() }, [])

  const otp = digits.join('')

  const handleDigit = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1)
    const newDigits = [...digits]
    newDigits[index] = digit
    setDigits(newDigits)
    if (digit && index < 3) inputRefs[index + 1].current?.focus()
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs[index - 1].current?.focus()
    }
    if (e.key === 'ArrowLeft' && index > 0) inputRefs[index - 1].current?.focus()
    if (e.key === 'ArrowRight' && index < 3) inputRefs[index + 1].current?.focus()
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4)
    const newDigits = ['', '', '', '']
    pasted.split('').forEach((d, i) => { newDigits[i] = d })
    setDigits(newDigits)
    inputRefs[Math.min(pasted.length, 3)].current?.focus()
  }

  const fillDevOtp = () => {
    if (!devOtp) return
    const chars = devOtp.slice(0, 4).split('')
    setDigits([chars[0] ?? '', chars[1] ?? '', chars[2] ?? '', chars[3] ?? ''])
    inputRefs[3].current?.focus()
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    if (otp.length !== 4) { setError('Please enter the 4-digit code'); return }
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/api/auth/verify-otp', {
        phone_number: phoneNumber,
        otp,
        full_name: fullName.trim() || undefined,
      })
      setToken(res.data.token)
      onSuccess(res.data.token)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Verification failed. Try again.')
      setDigits(['', '', '', ''])
      inputRefs[0].current?.focus()
    }
    setLoading(false)
  }

  return (
    <form onSubmit={handleVerify} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* Dev OTP banner */}
      {devOtp && (
        <button
          type="button"
          onClick={fillDevOtp}
          style={{
            background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)',
            borderRadius: 16, padding: '14px 20px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
            transition: 'all 0.2s', width: '100%',
          }}
          onMouseOver={e => (e.currentTarget.style.background = 'rgba(34,197,94,0.18)')}
          onMouseOut={e => (e.currentTarget.style.background = 'rgba(34,197,94,0.1)')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 20 }}>📱</span>
            <div style={{ textAlign: 'left' }}>
              <p style={{ color: '#8A8E99', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 3 }}>
                Dev Mode OTP
              </p>
              <p style={{ color: '#22c55e', fontSize: 22, fontWeight: 900, letterSpacing: '0.15em', fontFamily: 'monospace' }}>
                {devOtp}
              </p>
            </div>
          </div>
          <span style={{ color: '#22c55e', fontSize: 12, fontWeight: 700, opacity: 0.7 }}>Tap to fill →</span>
        </button>
      )}

      {/* Full name */}
      <div>
        <label style={{ color: '#8A8E99', fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 10, display: 'block' }}>
          Full Name <span style={{ color: '#6b7280', fontWeight: 400 }}>(optional)</span>
        </label>
        <input
          type="text"
          value={fullName}
          onChange={e => setFullName(e.target.value)}
          placeholder="Your name"
          style={{
            width: '100%', background: '#18191C', color: '#F7F8F8',
            border: '1.5px solid rgba(222,126,81,0.2)', borderRadius: 16,
            padding: '15px 20px', fontSize: 16, outline: 'none',
            transition: 'border-color 0.2s', fontFamily: 'inherit',
          }}
          onFocus={e => e.target.style.borderColor = '#DE7E51'}
          onBlur={e => e.target.style.borderColor = 'rgba(222,126,81,0.2)'}
        />
      </div>

      {/* 4-digit OTP boxes */}
      <div>
        <label style={{ color: '#8A8E99', fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 14, display: 'block' }}>
          Enter OTP Code
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }} onPaste={handlePaste}>
          {digits.map((digit, i) => (
            <input
              key={i}
              ref={inputRefs[i]}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={e => handleDigit(i, e.target.value)}
              onKeyDown={e => handleKeyDown(i, e)}
              style={{
                width: '100%', height: 76, textAlign: 'center',
                fontSize: 32, fontWeight: 900, fontFamily: 'monospace',
                background: digit ? 'rgba(222,126,81,0.08)' : '#18191C',
                color: digit ? '#DE7E51' : '#F7F8F8',
                border: `2px solid ${digit ? 'rgba(222,126,81,0.5)' : 'rgba(222,126,81,0.2)'}`,
                borderRadius: 20, outline: 'none', cursor: 'text',
                transition: 'all 0.15s ease',
                boxShadow: digit ? '0 0 24px rgba(222,126,81,0.18)' : 'none',
              }}
              onFocus={e => {
                e.target.style.borderColor = '#DE7E51'
                e.target.style.boxShadow = '0 0 24px rgba(222,126,81,0.3)'
              }}
              onBlur={e => {
                if (!digit) {
                  e.target.style.borderColor = 'rgba(222,126,81,0.2)'
                  e.target.style.boxShadow = 'none'
                }
              }}
            />
          ))}
        </div>
        <p style={{ color: '#6b7280', fontSize: 12, textAlign: 'center', marginTop: 10 }}>
          Tip: paste the code directly — it'll fill all 4 boxes
        </p>
      </div>

      {/* Error */}
      {error && (
        <div style={{
          background: 'rgba(222,126,81,0.08)', border: '1px solid rgba(222,126,81,0.3)',
          borderRadius: 14, padding: '14px 18px',
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <span style={{ fontSize: 18 }}>⚠️</span>
          <p style={{ color: '#DE7E51', fontSize: 14, fontWeight: 500 }}>{error}</p>
        </div>
      )}

      {/* Verify button */}
      <button
        type="submit"
        disabled={otp.length !== 4 || loading}
        style={{
          width: '100%', padding: '18px', borderRadius: 18,
          background: otp.length === 4 && !loading
            ? 'linear-gradient(135deg, #DE7E51, #EAA57D)'
            : 'rgba(222,126,81,0.15)',
          border: 'none', color: '#F7F8F8', fontSize: 17, fontWeight: 800,
          cursor: otp.length === 4 && !loading ? 'pointer' : 'not-allowed',
          transition: 'all 0.2s',
          boxShadow: otp.length === 4 && !loading ? '0 8px 24px rgba(222,126,81,0.4)' : 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
        }}
      >
        {loading ? (
          <>
            <div style={{ width: 20, height: 20, border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', borderRadius: '50%', animation: 'spin-slow 0.8s linear infinite' }} />
            Verifying…
          </>
        ) : (
          otp.length === 4 ? '✓ Verify & Login' : `Enter ${4 - otp.length} more digit${4 - otp.length !== 1 ? 's' : ''}`
        )}
      </button>
    </form>
  )
}
