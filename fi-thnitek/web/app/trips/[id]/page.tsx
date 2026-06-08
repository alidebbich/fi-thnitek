'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import api from '../../../lib/api'

interface Trip {
  id: string
  from_city: string
  to_city: string
  departure_time: string
  available_seats: number
  price_per_seat: number
  meeting_point: string
  driver_name: string
  driver_id: string
  trust_score: number
  cin_status: string
  preferences: { smoking: boolean; music: boolean; women_only: boolean } | string
}

interface Segment {
  id: string
  from_waypoint: string
  to_waypoint: string
  segment_price: number
  seats_remaining: number
}

export default function TripDetailPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()

  const tripId = params.id as string
  const segmentId = searchParams.get('segment_id')

  const [trip, setTrip] = useState<Trip | null>(null)
  const [segments, setSegments] = useState<Segment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingSuccess, setBookingSuccess] = useState(false)
  const [seats, setSeats] = useState(1)
  const [payMethod, setPayMethod] = useState<'cash' | 'd17'>('cash')

  useEffect(() => {
    if (!tripId) return
    api.get(`/api/trips/${tripId}`)
      .then(res => {
        setTrip(res.data.trip)
        setSegments(res.data.segments || [])
        setLoading(false)
      })
      .catch(() => {
        setError('Could not load trip details.')
        setLoading(false)
      })
  }, [tripId])

  const handleBook = async () => {
    if (!segmentId) { alert('Missing segment ID. Please search for trips again.'); return }
    setBookingLoading(true)
    try {
      await api.post('/api/bookings', {
        trip_id: tripId,
        segment_id: segmentId,
        seats_booked: seats,
        payment_method: payMethod,
        booking_type: 'one_off',
      })
      setBookingSuccess(true)
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error booking trip')
    }
    setBookingLoading(false)
  }

  /* ── Loading ── */
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#18191C', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 56, height: 56, border: '3px solid rgba(222,126,81,0.15)', borderTop: '3px solid #DE7E51', borderRadius: '50%', animation: 'spin-slow 0.9s linear infinite', margin: '0 auto 20px' }} />
          <p style={{ color: '#8A8E99', fontSize: 15 }}>Loading trip details…</p>
        </div>
      </div>
    )
  }

  /* ── Error ── */
  if (error || !trip) {
    return (
      <div style={{ minHeight: '100vh', background: '#18191C', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
        <div style={{ textAlign: 'center', maxWidth: 400 }}>
          <p style={{ fontSize: 56, marginBottom: 20 }}>⚠️</p>
          <p style={{ color: '#DE7E51', fontSize: 18, fontWeight: 700, marginBottom: 10 }}>{error || 'Trip not found'}</p>
          <button onClick={() => router.back()} style={{ background: 'transparent', border: '1px solid rgba(222,126,81,0.3)', color: '#8A8E99', borderRadius: 14, padding: '12px 24px', fontSize: 14, cursor: 'pointer' }}>
            ← Go back
          </button>
        </div>
      </div>
    )
  }

  const prefs = typeof trip.preferences === 'string' ? JSON.parse(trip.preferences) : trip.preferences ?? {}
  const depTime = new Date(trip.departure_time)
  const targetSegment = segments.find(s => s.id === segmentId) || segments[0]
  const price = targetSegment?.segment_price ?? trip.price_per_seat
  const fromLabel = targetSegment?.from_waypoint || trip.from_city
  const toLabel = targetSegment?.to_waypoint || trip.to_city
  const seatsLeft = targetSegment?.seats_remaining ?? trip.available_seats

  return (
    <div style={{ minHeight: '100vh', background: '#18191C', color: '#F7F8F8' }}>
      {/* Ambient */}
      <div style={{ position: 'fixed', top: -100, right: -100, width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(222,126,81,0.06), transparent)', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'fixed', bottom: -100, left: -100, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(212,165,116,0.05), transparent)', pointerEvents: 'none', zIndex: 0 }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 860, margin: '0 auto', padding: '56px 24px 80px' }}>

        {/* Back */}
        <button onClick={() => router.back()} style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(222,126,81,0.07)', border: '1px solid rgba(222,126,81,0.18)',
          color: '#DE7E51', borderRadius: 14, padding: '10px 20px',
          fontSize: 14, fontWeight: 600, cursor: 'pointer', marginBottom: 36,
          transition: 'all 0.2s',
        }}
          onMouseOver={e => (e.currentTarget.style.background = 'rgba(222,126,81,0.14)')}
          onMouseOut={e => (e.currentTarget.style.background = 'rgba(222,126,81,0.07)')}
        >
          ← Back to results
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>

          {/* ── LEFT COLUMN ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Main trip card */}
            <div style={{ background: '#222429', border: '1px solid rgba(222,126,81,0.18)', borderRadius: 32, overflow: 'hidden' }}>
              {/* Header */}
              <div style={{ background: 'rgba(15,12,10,0.8)', padding: '28px 32px', borderBottom: '1px solid rgba(222,126,81,0.1)' }}>
                <p style={{ color: '#DE7E51', fontSize: 11, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 10 }}>Trip Route</p>
                <h1 style={{ fontSize: 'clamp(26px, 3vw, 34px)', fontWeight: 900, letterSpacing: '-0.02em', marginBottom: 4 }}>
                  {fromLabel} <span style={{ color: '#DE7E51' }}>→</span> {toLabel}
                </h1>
                <p style={{ color: '#8A8E99', fontSize: 14 }}>
                  {depTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              </div>

              {/* Details grid */}
              <div style={{ padding: '28px 32px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14, marginBottom: 24 }}>
                  {[
                    { label: 'Departure time', value: depTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }), icon: '🕐' },
                    { label: 'Seats available', value: `${seatsLeft} seat${seatsLeft !== 1 ? 's' : ''}`, icon: '💺' },
                    { label: 'Meeting point', value: trip.meeting_point || 'Not specified', icon: '📍' },
                    { label: 'Price per seat', value: `${price} TND`, icon: '💰' },
                  ].map(item => (
                    <div key={item.label} style={{
                      background: 'rgba(15,12,10,0.5)', border: '1px solid rgba(222,126,81,0.08)',
                      borderRadius: 18, padding: '16px 20px',
                    }}>
                      <p style={{ color: '#8A8E99', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>{item.icon} {item.label}</p>
                      <p style={{ color: '#F7F8F8', fontSize: 15, fontWeight: 600 }}>{item.value}</p>
                    </div>
                  ))}
                </div>

                {/* Price badge */}
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  background: 'rgba(222,126,81,0.06)', border: '1px solid rgba(222,126,81,0.15)',
                  borderRadius: 20, padding: '18px 24px',
                }}>
                  <div>
                    <p style={{ color: '#8A8E99', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>Total for {seats} seat{seats > 1 ? 's' : ''}</p>
                    <p style={{ color: '#F2D8A7', fontSize: 28, fontWeight: 900, letterSpacing: '-0.02em' }}>
                      {(price * seats).toFixed(3)} <span style={{ fontSize: 14, color: '#8A8E99', fontWeight: 500 }}>TND</span>
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <button onClick={() => setSeats(s => Math.max(1, s - 1))} style={{
                      width: 40, height: 40, borderRadius: 12, background: 'rgba(222,126,81,0.1)',
                      border: '1px solid rgba(222,126,81,0.2)', color: '#DE7E51', fontSize: 22, cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700,
                    }}>−</button>
                    <span style={{ color: '#F7F8F8', fontWeight: 800, fontSize: 18, minWidth: 24, textAlign: 'center' }}>{seats}</span>
                    <button onClick={() => setSeats(s => Math.min(seatsLeft, s + 1))} style={{
                      width: 40, height: 40, borderRadius: 12, background: 'rgba(222,126,81,0.1)',
                      border: '1px solid rgba(222,126,81,0.2)', color: '#DE7E51', fontSize: 22, cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700,
                    }}>+</button>
                  </div>
                </div>
              </div>
            </div>

            {/* Driver card */}
            <div style={{ background: '#222429', border: '1px solid rgba(222,126,81,0.15)', borderRadius: 28, padding: '28px 32px' }}>
              <p style={{ color: '#DE7E51', fontSize: 11, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 18 }}>Driver</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <div style={{
                  width: 60, height: 60, borderRadius: '50%',
                  background: 'rgba(222,126,81,0.15)', border: '2px solid rgba(222,126,81,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 26, fontWeight: 800, color: '#DE7E51', flexShrink: 0,
                }}>
                  {trip.driver_name?.[0]?.toUpperCase() ?? '?'}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ color: '#F7F8F8', fontWeight: 700, fontSize: 18, marginBottom: 6 }}>{trip.driver_name}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <span style={{
                      background: 'rgba(222,126,81,0.12)', border: '1px solid rgba(222,126,81,0.25)',
                      borderRadius: 10, padding: '4px 12px', color: '#DE7E51', fontSize: 12, fontWeight: 700,
                    }}>★ {trip.trust_score}/100</span>
                    {trip.cin_status === 'verified' && (
                      <span style={{
                        background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)',
                        borderRadius: 10, padding: '4px 12px', color: '#22c55e', fontSize: 12, fontWeight: 700,
                      }}>✓ ID Verified</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Preferences card */}
            <div style={{ background: '#222429', border: '1px solid rgba(222,126,81,0.15)', borderRadius: 28, padding: '28px 32px' }}>
              <p style={{ color: '#DE7E51', fontSize: 11, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 18 }}>Trip Preferences</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                {[
                  { label: prefs.smoking ? '🚬 Smoking allowed' : '🚭 No smoking', active: !prefs.smoking },
                  { label: prefs.music ? '🎵 Music on' : '🔇 No music', active: prefs.music },
                  { label: prefs.women_only ? '👩 Women only' : '👥 Mixed gender', active: prefs.women_only },
                ].map((pref, i) => (
                  <span key={i} style={{
                    background: pref.active ? 'rgba(222,126,81,0.1)' : 'rgba(15,12,10,0.5)',
                    border: `1px solid ${pref.active ? 'rgba(222,126,81,0.3)' : 'rgba(222,126,81,0.08)'}`,
                    borderRadius: 12, padding: '8px 16px', color: pref.active ? '#F7F8F8' : '#8A8E99',
                    fontSize: 13, fontWeight: 500,
                  }}>
                    {pref.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* ── RIGHT: Booking sidebar ── */}
          <div style={{ position: 'sticky', top: 90 }}>
            <div style={{ background: '#222429', border: '1px solid rgba(222,126,81,0.2)', borderRadius: 28, overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.4)' }}>
              <div style={{ background: 'linear-gradient(135deg, rgba(222,126,81,0.14), rgba(212,165,116,0.07))', padding: '24px 24px 20px', borderBottom: '1px solid rgba(222,126,81,0.12)' }}>
                <p style={{ color: '#8A8E99', fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6 }}>Book this ride</p>
                <p style={{ color: '#F2D8A7', fontSize: 32, fontWeight: 900, letterSpacing: '-0.02em' }}>
                  {(price * seats).toFixed(3)} <span style={{ fontSize: 14, color: '#8A8E99', fontWeight: 500 }}>TND</span>
                </p>
              </div>

              <div style={{ padding: '24px' }}>
                {/* Payment method */}
                <p style={{ color: '#8A8E99', fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12 }}>Payment method</p>
                <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
                  {(['cash', 'd17'] as const).map(m => (
                    <button
                      key={m}
                      onClick={() => setPayMethod(m)}
                      style={{
                        flex: 1, padding: '12px', borderRadius: 14,
                        background: payMethod === m ? 'rgba(222,126,81,0.12)' : 'rgba(15,12,10,0.6)',
                        border: `1.5px solid ${payMethod === m ? 'rgba(222,126,81,0.4)' : 'rgba(222,126,81,0.1)'}`,
                        color: payMethod === m ? '#F7F8F8' : '#8A8E99',
                        fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                        textTransform: 'capitalize',
                      }}
                    >
                      {m === 'cash' ? '💵 Cash' : '📱 D17'}
                    </button>
                  ))}
                </div>

                {/* Summary */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
                  {[
                    { label: 'Seats', value: `${seats} × ${price} TND` },
                    { label: 'Route', value: `${fromLabel} → ${toLabel}` },
                    { label: 'Date', value: depTime.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) },
                  ].map(item => (
                    <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                      <span style={{ color: '#8A8E99', fontSize: 13 }}>{item.label}</span>
                      <span style={{ color: '#F7F8F8', fontSize: 13, fontWeight: 500, textAlign: 'right' }}>{item.value}</span>
                    </div>
                  ))}
                </div>

                {/* Book button or success */}
                {bookingSuccess ? (
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 44, marginBottom: 12 }}>🎉</div>
                    <p style={{ color: '#22c55e', fontWeight: 700, fontSize: 16, marginBottom: 6 }}>Booking Requested!</p>
                    <p style={{ color: '#8A8E99', fontSize: 13, marginBottom: 20 }}>Waiting for driver approval.</p>
                    <Link href="/bookings" style={{
                      display: 'block', textAlign: 'center',
                      background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)',
                      color: '#22c55e', borderRadius: 14, padding: '12px 20px',
                      fontSize: 14, fontWeight: 700, textDecoration: 'none',
                    }}>
                      View My Bookings →
                    </Link>
                  </div>
                ) : (
                  <button
                    onClick={handleBook}
                    disabled={bookingLoading || seatsLeft === 0}
                    className="btn-primary"
                    style={{
                      width: '100%', fontSize: 16, padding: '18px', borderRadius: 18,
                      opacity: bookingLoading || seatsLeft === 0 ? 0.6 : 1,
                      cursor: bookingLoading || seatsLeft === 0 ? 'not-allowed' : 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                    }}
                  >
                    {bookingLoading ? (
                      <>
                        <span style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', borderRadius: '50%', display: 'inline-block', animation: 'spin-slow 0.8s linear infinite' }} />
                        Booking…
                      </>
                    ) : seatsLeft === 0 ? '❌ No seats left' : '🚗 Book This Ride'}
                  </button>
                )}

                <p style={{ color: '#6b7280', fontSize: 11, textAlign: 'center', marginTop: 14 }}>
                  Pay on arrival · Free cancellation
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
