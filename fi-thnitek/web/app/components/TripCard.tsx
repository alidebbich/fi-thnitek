'use client'

import Link from 'next/link'

interface TripCardProps {
  trip: {
    id: string
    segment_id?: string
    from_city: string
    to_city: string
    departure_time: string
    driver_name: string
    trust_score: number
    avatar_url: string | null
    seats_remaining: number
    segment_price: number
    preferences: { smoking?: boolean; music?: boolean; women_only?: boolean } | string
    meeting_point: string
  }
}

export default function TripCard({ trip }: TripCardProps) {
  const prefs =
    typeof trip.preferences === 'string' ? JSON.parse(trip.preferences) : trip.preferences ?? {}

  const depTime = new Date(trip.departure_time)
  const timeStr = depTime.toLocaleTimeString('en-TN', { hour: '2-digit', minute: '2-digit' })
  const dateStr = depTime.toLocaleDateString('en-TN', { weekday: 'short', month: 'short', day: 'numeric' })

  const trustColor =
    trip.trust_score >= 80 ? '#22c55e' : trip.trust_score >= 50 ? '#F2D8A7' : '#DE7E51'

  return (
    <Link
      href={`/trips/${trip.id}?segment_id=${trip.segment_id}`}
      style={{ textDecoration: 'none', display: 'block' }}
    >
      <div
        style={{
          background: '#222429',
          border: '1px solid rgba(222,126,81,0.15)',
          borderRadius: 24,
          padding: '22px 26px',
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          transition: 'all 0.25s ease',
          cursor: 'pointer',
          position: 'relative',
          overflow: 'hidden',
        }}
        onMouseOver={e => {
          const el = e.currentTarget as HTMLDivElement
          el.style.borderColor = 'rgba(222,126,81,0.4)'
          el.style.transform = 'translateY(-3px)'
          el.style.boxShadow = '0 20px 60px rgba(0,0,0,0.35), 0 0 30px rgba(222,126,81,0.08)'
        }}
        onMouseOut={e => {
          const el = e.currentTarget as HTMLDivElement
          el.style.borderColor = 'rgba(222,126,81,0.15)'
          el.style.transform = 'translateY(0)'
          el.style.boxShadow = 'none'
        }}
      >
        {/* Corner accent */}
        <div style={{
          position: 'absolute', top: 0, right: 0, width: 100, height: 100,
          background: 'radial-gradient(ellipse at top right, rgba(222,126,81,0.07), transparent)',
          pointerEvents: 'none',
        }} />

        {/* Driver avatar */}
        <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, width: 64 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 18,
            background: 'rgba(222,126,81,0.15)', border: '2px solid rgba(222,126,81,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22, fontWeight: 900, color: '#DE7E51',
          }}>
            {trip.driver_name?.[0]?.toUpperCase() ?? '?'}
          </div>
          <p style={{ fontSize: 12, fontWeight: 600, color: '#F7F8F8', textAlign: 'center', lineHeight: 1.2, maxWidth: 60, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {trip.driver_name}
          </p>
          <p style={{ fontSize: 12, fontWeight: 700, color: trustColor }}>★ {trip.trust_score ?? 0}</p>
        </div>

        {/* Route & details */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span style={{ fontSize: 18, fontWeight: 800, color: '#F7F8F8' }}>{trip.from_city}</span>
            <span style={{ color: '#DE7E51', fontSize: 16, fontWeight: 900 }}>→</span>
            <span style={{ fontSize: 18, fontWeight: 800, color: '#F7F8F8' }}>{trip.to_city}</span>
          </div>
          <p style={{ color: '#8A8E99', fontSize: 13, marginBottom: 4 }}>
            {dateStr} at <span style={{ color: '#F7F8F8', fontWeight: 600 }}>{timeStr}</span>
          </p>
          {trip.meeting_point && (
            <p style={{ color: '#8A8E99', fontSize: 12, marginBottom: 8 }}>📍 {trip.meeting_point}</p>
          )}
          {/* Preference badges */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {prefs.smoking === false && (
              <span style={{ background: 'rgba(222,126,81,0.08)', border: '1px solid rgba(222,126,81,0.2)', borderRadius: 100, padding: '3px 10px', color: '#DE7E51', fontSize: 11, fontWeight: 600 }}>
                🚭 No smoking
              </span>
            )}
            {prefs.music && (
              <span style={{ background: 'rgba(212,165,116,0.08)', border: '1px solid rgba(212,165,116,0.2)', borderRadius: 100, padding: '3px 10px', color: '#F2D8A7', fontSize: 11, fontWeight: 600 }}>
                🎵 Music
              </span>
            )}
            {prefs.women_only && (
              <span style={{ background: 'rgba(222,126,81,0.08)', border: '1px solid rgba(222,126,81,0.2)', borderRadius: 100, padding: '3px 10px', color: '#DE7E51', fontSize: 11, fontWeight: 600 }}>
                👩 Women only
              </span>
            )}
          </div>
        </div>

        {/* Price & seats */}
        <div style={{ flexShrink: 0, textAlign: 'right', display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end' }}>
          <div>
            <p style={{ fontSize: 26, fontWeight: 900, color: '#F2D8A7', lineHeight: 1 }}>{trip.segment_price}</p>
            <p style={{ fontSize: 11, color: '#8A8E99', marginTop: 3 }}>TND / seat</p>
          </div>
          <div style={{
            background: 'rgba(222,126,81,0.1)', border: '1px solid rgba(222,126,81,0.2)',
            borderRadius: 12, padding: '5px 14px', textAlign: 'center',
          }}>
            <p style={{ color: '#F7F8F8', fontWeight: 700, fontSize: 14 }}>{trip.seats_remaining}</p>
            <p style={{ color: '#8A8E99', fontSize: 10 }}>seats</p>
          </div>
          {/* Book CTA */}
          <div style={{
            background: 'linear-gradient(135deg, #DE7E51, #EAA57D)',
            borderRadius: 12, padding: '9px 18px',
            boxShadow: '0 4px 14px rgba(222,126,81,0.3)',
          }}>
            <span style={{ color: '#F7F8F8', fontSize: 13, fontWeight: 700 }}>Book →</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
