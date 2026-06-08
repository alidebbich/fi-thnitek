'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../../lib/api'
import TripCard from '../components/TripCard'

const CITIES = [
  'Tunis', 'Sfax', 'Sousse', 'Bizerte', 'Nabeul', 'Monastir',
  'Mahdia', 'Gabes', 'Gafsa', 'Kairouan', 'Hammamet', 'Djerba',
  'Beja', 'Jendouba', 'Siliana', 'Zaghouan', 'Ben Arous', 'Ariana',
  'Manouba', 'Medenine', 'Tataouine', 'Kebili', 'Tozeur', 'Kasserine',
  'Sidi Bouzid', 'Kef',
]

const QUICK_ROUTES = [
  { from: 'Tunis', to: 'Sfax' },
  { from: 'Tunis', to: 'Sousse' },
  { from: 'Sousse', to: 'Monastir' },
  { from: 'Tunis', to: 'Nabeul' },
  { from: 'Sfax', to: 'Gabes' },
  { from: 'Tunis', to: 'Bizerte' },
]

interface SearchParams {
  from_city: string
  to_city: string
  date: string
  seats: number
}

export default function SearchPage() {
  const today = new Date().toISOString().split('T')[0]
  const [params, setParams] = useState<SearchParams>({
    from_city: '',
    to_city: '',
    date: today,
    seats: 1,
  })
  const [submitted, setSubmitted] = useState(false)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['trips', params],
    queryFn: () =>
      api
        .get('/api/trips/search', {
          params: {
            from_city: params.from_city,
            to_city: params.to_city,
            date: params.date,
            seats: params.seats,
          },
        })
        .then((r) => r.data.trips as any[]),
    enabled: submitted && !!params.from_city && !!params.to_city && !!params.date,
  })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
  }

  const applyQuickRoute = (from: string, to: string) => {
    setParams(p => ({ ...p, from_city: from, to_city: to }))
    setSubmitted(false)
  }

  const labelStyle: React.CSSProperties = {
    display: 'flex', flexDirection: 'column', gap: 8,
  }
  const labelTextStyle: React.CSSProperties = {
    color: '#8A8E99', fontSize: 11, fontWeight: 700,
    letterSpacing: '0.1em', textTransform: 'uppercase',
  }

  return (
    <div style={{ minHeight: '100vh', background: '#18191C' }}>
      {/* Background */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -100, right: -100, width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(222,126,81,0.07) 0%, transparent 70%)' }} />
      </div>

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1100, margin: '0 auto', padding: '56px 24px 80px' }}>

        {/* Header */}
        <div style={{ marginBottom: 48 }}>
          <p style={{ color: '#DE7E51', fontSize: 12, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 12 }}>Search</p>
          <h1 style={{ fontSize: 'clamp(36px, 5vw, 56px)', fontWeight: 900, letterSpacing: '-0.03em', marginBottom: 12, lineHeight: 1.05 }}>
            Find your perfect ride,{' '}
            <span style={{ background: 'linear-gradient(135deg, #DE7E51, #F2D8A7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              anytime.
            </span>
          </h1>
          <p style={{ color: '#8A8E99', fontSize: 17, maxWidth: 520, lineHeight: 1.6 }}>
            Search affordable, trusted carpooling trips between Tunisian cities.
          </p>
        </div>

        {/* Search Form Card */}
        <form onSubmit={handleSearch} style={{
          background: '#222429',
          border: '1px solid rgba(222,126,81,0.2)',
          borderRadius: 28,
          padding: '28px 32px',
          marginBottom: 28,
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, marginBottom: 20 }}>
            {/* From */}
            <div style={labelStyle}>
              <span style={labelTextStyle}>🚦 From</span>
              <select
                required
                value={params.from_city}
                onChange={(e) => { setParams(p => ({ ...p, from_city: e.target.value })); setSubmitted(false) }}
                className="field-input"
              >
                <option value="">Select city</option>
                {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* To */}
            <div style={labelStyle}>
              <span style={labelTextStyle}>📍 To</span>
              <select
                required
                value={params.to_city}
                onChange={(e) => { setParams(p => ({ ...p, to_city: e.target.value })); setSubmitted(false) }}
                className="field-input"
              >
                <option value="">Select city</option>
                {CITIES.filter(c => c !== params.from_city).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Date */}
            <div style={labelStyle}>
              <span style={labelTextStyle}>📅 Date</span>
              <input
                type="date"
                required
                value={params.date}
                min={today}
                onChange={(e) => { setParams(p => ({ ...p, date: e.target.value })); setSubmitted(false) }}
                className="field-input"
              />
            </div>

            {/* Seats + CTA */}
            <div style={labelStyle}>
              <span style={labelTextStyle}>💺 Seats</span>
              <div style={{ display: 'flex', gap: 12 }}>
                <select
                  value={params.seats}
                  onChange={(e) => setParams(p => ({ ...p, seats: Number(e.target.value) }))}
                  className="field-input"
                  style={{ flex: 1 }}
                >
                  {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n} seat{n > 1 ? 's' : ''}</option>)}
                </select>
                <button type="submit" className="btn-primary" style={{ fontSize: 15, padding: '12px 20px', borderRadius: 14, whiteSpace: 'nowrap', flexShrink: 0 }}>
                  Search
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* Quick routes */}
        {!submitted && (
          <div style={{ marginBottom: 40 }}>
            <p style={{ color: '#8A8E99', fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 14 }}>
              Popular Routes
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {QUICK_ROUTES.map((r, i) => (
                <button
                  key={i}
                  onClick={() => applyQuickRoute(r.from, r.to)}
                  style={{
                    background: 'rgba(34,36,41,0.8)', border: '1px solid rgba(222,126,81,0.15)',
                    borderRadius: 100, padding: '9px 18px', color: '#F7F8F8', fontSize: 13,
                    fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                    display: 'flex', alignItems: 'center', gap: 8
                  }}
                  onMouseOver={e => { e.currentTarget.style.borderColor = 'rgba(222,126,81,0.4)'; e.currentTarget.style.background = 'rgba(222,126,81,0.08)' }}
                  onMouseOut={e => { e.currentTarget.style.borderColor = 'rgba(222,126,81,0.15)'; e.currentTarget.style.background = 'rgba(34,36,41,0.8)' }}
                >
                  {r.from} <span style={{ color: '#DE7E51' }}>→</span> {r.to}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {submitted && (
          <div>
            {isLoading && (
              <div style={{ textAlign: 'center', padding: '80px 0' }}>
                <div style={{ width: 48, height: 48, border: '3px solid rgba(222,126,81,0.15)', borderTop: '3px solid #DE7E51', borderRadius: '50%', animation: 'spin-slow 0.8s linear infinite', margin: '0 auto 20px' }} />
                <p style={{ color: '#8A8E99', fontSize: 15 }}>Searching for trips…</p>
              </div>
            )}

            {isError && (
              <div style={{ textAlign: 'center', padding: '80px 0' }}>
                <p style={{ fontSize: 48, marginBottom: 16 }}>⚠️</p>
                <p style={{ color: '#DE7E51', fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Could not reach the server</p>
                <p style={{ color: '#8A8E99', fontSize: 14 }}>Make sure the backend is running on port 5000.</p>
              </div>
            )}

            {data && data.length === 0 && (
              <div style={{ textAlign: 'center', padding: '80px 0' }}>
                <p style={{ fontSize: 56, marginBottom: 20 }}>🔍</p>
                <p style={{ color: '#F7F8F8', fontSize: 20, fontWeight: 700, marginBottom: 8 }}>No trips found</p>
                <p style={{ color: '#8A8E99', fontSize: 15 }}>Try a different date or route.</p>
              </div>
            )}

            {data && data.length > 0 && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                  <h2 style={{ fontSize: 20, fontWeight: 800, color: '#F7F8F8' }}>
                    {data.length} trip{data.length !== 1 ? 's' : ''} found
                  </h2>
                  <span style={{ color: '#8A8E99', fontSize: 13 }}>
                    {params.from_city} → {params.to_city} · {params.date}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {data.map((trip: any) => (
                    <TripCard key={trip.id} trip={trip} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
