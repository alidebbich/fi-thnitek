'use client'

import { useState } from 'react'
import api from '../../lib/api'
import { useRouter } from 'next/navigation'

const CITIES = [
  'Tunis', 'Sfax', 'Sousse', 'Bizerte', 'Nabeul', 'Monastir',
  'Mahdia', 'Gabes', 'Gafsa', 'Kairouan', 'Hammamet', 'Djerba',
  'Beja', 'Jendouba', 'Siliana', 'Zaghouan', 'Ben Arous', 'Ariana',
  'Manouba', 'Medenine', 'Tataouine', 'Kebili', 'Tozeur', 'Kasserine',
]

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
const MINUTES = ['00', '15', '30', '45']

interface FormState {
  from_city: string
  to_city: string
  price_per_seat: string
  available_seats: string
  meeting_point: string
  smoking: boolean
  music: boolean
  women_only: boolean
}

function Toggle({ label, emoji, value, onChange }: { label: string; emoji: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div
      onClick={() => onChange(!value)}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 20px', borderRadius: 16,
        background: value ? 'rgba(222,126,81,0.08)' : 'rgba(15,12,10,0.6)',
        border: `1.5px solid ${value ? 'rgba(222,126,81,0.35)' : 'rgba(222,126,81,0.12)'}`,
        cursor: 'pointer', transition: 'all 0.2s', userSelect: 'none'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ fontSize: 22 }}>{emoji}</span>
        <span style={{ color: '#F7F8F8', fontSize: 15, fontWeight: 600 }}>{label}</span>
      </div>
      {/* Toggle pill */}
      <div style={{
        width: 48, height: 26, borderRadius: 13,
        background: value ? '#DE7E51' : 'rgba(222,126,81,0.15)',
        border: '1px solid rgba(222,126,81,0.2)',
        transition: 'background 0.2s', position: 'relative', flexShrink: 0
      }}>
        <div style={{
          position: 'absolute', top: 3, left: value ? 24 : 3,
          width: 18, height: 18, borderRadius: '50%',
          background: value ? '#F7F8F8' : '#8A8E99',
          transition: 'left 0.2s, background 0.2s'
        }} />
      </div>
    </div>
  )
}

export default function PostTripPage() {
  const router = useRouter()
  const [form, setForm] = useState<FormState>({
    from_city: '', to_city: '',
    price_per_seat: '', available_seats: '3',
    meeting_point: '',
    smoking: false, music: true, women_only: false,
  })
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [hour, setHour] = useState('08')
  const [minute, setMinute] = useState('00')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const set = (key: keyof FormState, val: any) =>
    setForm(prev => ({ ...prev, [key]: val }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!form.from_city || !form.to_city || !form.price_per_seat) {
      setError('Please fill all required fields.')
      return
    }
    setLoading(true)
    try {
      await api.post('/api/trips', {
        from_city: form.from_city,
        to_city: form.to_city,
        departure_time: `${date}T${hour}:${minute}:00`,
        available_seats: parseInt(form.available_seats),
        price_per_seat: parseFloat(form.price_per_seat),
        meeting_point: form.meeting_point,
        waypoints: [],
        trip_type: 'one_off',
        preferences: { smoking: form.smoking, music: form.music, women_only: form.women_only },
      })
      setSuccess(true)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Unable to post trip. Check your auth token.')
    }
    setLoading(false)
  }

  const fieldLabel: React.CSSProperties = {
    color: '#8A8E99', fontSize: 11, fontWeight: 700,
    letterSpacing: '0.1em', textTransform: 'uppercase',
    marginBottom: 8, display: 'block'
  }

  if (success) {
    return (
      <div style={{ minHeight: '100vh', background: '#18191C', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
        <div style={{ textAlign: 'center', maxWidth: 440 }}>
          <div style={{ fontSize: 80, marginBottom: 24 }}>🎉</div>
          <h2 style={{ fontSize: 36, fontWeight: 900, color: '#F7F8F8', marginBottom: 16 }}>Trip Posted!</h2>
          <p style={{ color: '#8A8E99', fontSize: 16, lineHeight: 1.6, marginBottom: 36 }}>
            Your trip is now live. Passengers can search and book your ride.
          </p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => setSuccess(false)} className="btn-secondary" style={{ fontSize: 15, padding: '14px 28px' }}>
              Post Another Trip
            </button>
            <button onClick={() => router.push('/search')} className="btn-primary" style={{ fontSize: 15, padding: '14px 28px' }}>
              Search Rides →
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#18191C' }}>
      {/* Background glow */}
      <div style={{ position: 'fixed', top: -100, left: -100, width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(222,126,81,0.07), transparent)', pointerEvents: 'none', zIndex: 0 }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 780, margin: '0 auto', padding: '56px 24px 80px' }}>

        {/* Header */}
        <div style={{ marginBottom: 48 }}>
          <p style={{ color: '#DE7E51', fontSize: 12, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 12 }}>Driver</p>
          <h1 style={{ fontSize: 'clamp(36px, 5vw, 52px)', fontWeight: 900, letterSpacing: '-0.03em', marginBottom: 12, lineHeight: 1.05 }}>
            Post a{' '}
            <span style={{ background: 'linear-gradient(135deg, #DE7E51, #F2D8A7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              new trip
            </span>
          </h1>
          <p style={{ color: '#8A8E99', fontSize: 16, lineHeight: 1.6, maxWidth: 480 }}>
            Create a trip for passengers to discover. Help others reach their destination while you earn.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

          {/* Route Card */}
          <div style={{ background: '#222429', border: '1px solid rgba(222,126,81,0.15)', borderRadius: 28, padding: 28 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: '#F7F8F8', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
              <span>🗺️</span> Route
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div>
                <label style={fieldLabel}>Departure city</label>
                <select value={form.from_city} onChange={e => set('from_city', e.target.value)} className="field-input" required>
                  <option value="">Choose city</option>
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={fieldLabel}>Destination city</label>
                <select value={form.to_city} onChange={e => set('to_city', e.target.value)} className="field-input" required>
                  <option value="">Choose city</option>
                  {CITIES.filter(c => c !== form.from_city).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Schedule Card */}
          <div style={{ background: '#222429', border: '1px solid rgba(222,126,81,0.15)', borderRadius: 28, padding: 28 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: '#F7F8F8', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
              <span>📅</span> Schedule
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 20, marginBottom: 20 }}>
              <div>
                <label style={fieldLabel}>Departure date</label>
                <input type="date" value={date} min={new Date().toISOString().split('T')[0]}
                  onChange={e => setDate(e.target.value)} className="field-input" required />
              </div>
              <div>
                <label style={fieldLabel}>Hour</label>
                <select value={hour} onChange={e => setHour(e.target.value)} className="field-input">
                  {HOURS.map(h => <option key={h} value={h}>{h}:00</option>)}
                </select>
              </div>
              <div>
                <label style={fieldLabel}>Minute</label>
                <select value={minute} onChange={e => setMinute(e.target.value)} className="field-input">
                  {MINUTES.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label style={fieldLabel}>Meeting point</label>
              <input
                value={form.meeting_point}
                onChange={e => set('meeting_point', e.target.value)}
                placeholder="e.g. Tunis Centre, near Agil station"
                className="field-input"
              />
            </div>
          </div>

          {/* Pricing Card */}
          <div style={{ background: '#222429', border: '1px solid rgba(222,126,81,0.15)', borderRadius: 28, padding: 28 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: '#F7F8F8', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
              <span>💰</span> Pricing & Seats
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
              <div>
                <label style={fieldLabel}>Price per seat (TND)</label>
                <input
                  type="number"
                  value={form.price_per_seat}
                  onChange={e => set('price_per_seat', e.target.value)}
                  placeholder="e.g. 8.500"
                  min="0.5"
                  step="0.5"
                  className="field-input"
                  required
                />
              </div>
              <div>
                <label style={fieldLabel}>Seats available</label>
                <select value={form.available_seats} onChange={e => set('available_seats', e.target.value)} className="field-input">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(n => <option key={n} value={String(n)}>{n}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Preferences Card */}
          <div style={{ background: '#222429', border: '1px solid rgba(222,126,81,0.15)', borderRadius: 28, padding: 28 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: '#F7F8F8', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
              <span>⚙️</span> Trip Preferences
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Toggle label="Smoking allowed" emoji="🚬" value={form.smoking} onChange={v => set('smoking', v)} />
              <Toggle label="Music on" emoji="🎵" value={form.music} onChange={v => set('music', v)} />
              <Toggle label="Women only" emoji="👩" value={form.women_only} onChange={v => set('women_only', v)} />
            </div>
          </div>

          {/* Error */}
          {error && (
            <div style={{ background: 'rgba(222,126,81,0.08)', border: '1px solid rgba(222,126,81,0.25)', borderRadius: 16, padding: '14px 20px', color: '#DE7E51', fontSize: 14, fontWeight: 500 }}>
              ⚠️ {error}
            </div>
          )}

          {/* Submit */}
          <button type="submit" disabled={loading} className="btn-primary" style={{ fontSize: 17, padding: '18px', borderRadius: 20, opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                <span style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', borderRadius: '50%', display: 'inline-block', animation: 'spin-slow 0.8s linear infinite' }} />
                Posting trip…
              </span>
            ) : '🚀 Post Your Ride'}
          </button>
        </form>
      </div>
    </div>
  )
}
