'use client'

import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import api from '../../lib/api'

const STATUS_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  pending:   { bg: 'rgba(217,119,6,0.12)',   color: '#F59E0B', label: 'Pending' },
  confirmed: { bg: 'rgba(5,150,105,0.12)',    color: '#10B981', label: 'Confirmed' },
  cancelled: { bg: 'rgba(220,38,38,0.12)',    color: '#EF4444', label: 'Cancelled' },
  completed: { bg: 'rgba(37,99,235,0.12)',    color: '#3B82F6', label: 'Completed' },
}

export default function BookingsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => api.get('/api/bookings/my').then((res) => res.data.bookings as any[]),
  })

  return (
    <div style={{ minHeight: '100vh', background: '#18191C' }}>
      {/* Ambient glow */}
      <div style={{ position: 'fixed', top: 0, right: 0, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(222,126,81,0.06), transparent)', pointerEvents: 'none', zIndex: 0 }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1000, margin: '0 auto', padding: '56px 24px 80px' }}>

        {/* Header */}
        <div style={{ marginBottom: 48 }}>
          <p style={{ color: '#DE7E51', fontSize: 12, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 12 }}>Your bookings</p>
          <h1 style={{ fontSize: 'clamp(36px, 5vw, 52px)', fontWeight: 900, letterSpacing: '-0.03em', marginBottom: 12, lineHeight: 1.05 }}>
            Ride history &{' '}
            <span style={{ background: 'linear-gradient(135deg, #DE7E51, #F2D8A7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              messages
            </span>
          </h1>
          <p style={{ color: '#8A8E99', fontSize: 16, lineHeight: 1.6, maxWidth: 480 }}>
            View the trips you've booked and stay connected with your drivers.
          </p>
        </div>

        {/* Loading */}
        {isLoading && (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div style={{ width: 48, height: 48, border: '3px solid rgba(222,126,81,0.15)', borderTop: '3px solid #DE7E51', borderRadius: '50%', animation: 'spin-slow 0.8s linear infinite', margin: '0 auto 20px' }} />
            <p style={{ color: '#8A8E99', fontSize: 15 }}>Loading your bookings…</p>
          </div>
        )}

        {/* Error */}
        {isError && (
          <div style={{ background: 'rgba(222,126,81,0.06)', border: '1px solid rgba(222,126,81,0.2)', borderRadius: 24, padding: '48px 40px', textAlign: 'center' }}>
            <p style={{ fontSize: 48, marginBottom: 16 }}>⚠️</p>
            <p style={{ color: '#DE7E51', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Unable to load bookings</p>
            <p style={{ color: '#8A8E99', fontSize: 14 }}>Verify the backend is running and you are logged in.</p>
            <Link href="/auth/login" style={{ display: 'inline-block', marginTop: 24 }} className="btn-primary">
              Sign In
            </Link>
          </div>
        )}

        {/* Empty */}
        {data && data.length === 0 && (
          <div style={{ background: 'rgba(34,36,41,0.6)', border: '1px solid rgba(222,126,81,0.12)', borderRadius: 28, padding: '72px 40px', textAlign: 'center' }}>
            <p style={{ fontSize: 64, marginBottom: 20 }}>📋</p>
            <p style={{ color: '#F7F8F8', fontSize: 22, fontWeight: 800, marginBottom: 10 }}>No bookings yet</p>
            <p style={{ color: '#8A8E99', fontSize: 15, marginBottom: 32 }}>Search for a trip and book your first ride.</p>
            <Link href="/search" className="btn-primary" style={{ display: 'inline-block', textDecoration: 'none', padding: '14px 32px', fontSize: 15 }}>
              Find a Ride →
            </Link>
          </div>
        )}

        {/* Bookings list */}
        {data && data.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {data.map((booking: any) => {
              const status = STATUS_STYLES[booking.status] || { bg: 'rgba(222,126,81,0.1)', color: '#DE7E51', label: booking.status }
              const dep = new Date(booking.departure_time)

              return (
                <div key={booking.id} style={{
                  background: '#222429', border: '1px solid rgba(222,126,81,0.12)', borderRadius: 28,
                  overflow: 'hidden', transition: 'border-color 0.2s, box-shadow 0.2s'
                }}
                  onMouseOver={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(222,126,81,0.3)'; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 12px 40px rgba(0,0,0,0.25)' }}
                  onMouseOut={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(222,126,81,0.12)'; (e.currentTarget as HTMLDivElement).style.boxShadow = 'none' }}
                >
                  {/* Top strip */}
                  <div style={{ background: 'rgba(15,12,10,0.5)', padding: '20px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', borderBottom: '1px solid rgba(222,126,81,0.08)' }}>
                    <h2 style={{ fontSize: 20, fontWeight: 800, color: '#F7F8F8' }}>
                      {booking.from_city} <span style={{ color: '#DE7E51' }}>→</span> {booking.to_city}
                    </h2>
                    <span style={{
                      background: status.bg, color: status.color,
                      border: `1px solid ${status.color}40`,
                      borderRadius: 100, padding: '6px 16px',
                      fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase'
                    }}>
                      {status.label}
                    </span>
                  </div>

                  <div style={{ padding: '24px 28px' }}>
                    {/* Info grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 24 }}>
                      {[
                        { label: 'Date', value: dep.toLocaleDateString('en-TN', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) },
                        { label: 'Time', value: dep.toLocaleTimeString('en-TN', { hour: '2-digit', minute: '2-digit' }) },
                        { label: 'Driver', value: booking.driver_name || '—' },
                        { label: 'Meeting Point', value: booking.meeting_point || 'Not specified' },
                      ].map(item => (
                        <div key={item.label} style={{ background: 'rgba(15,12,10,0.5)', border: '1px solid rgba(222,126,81,0.08)', borderRadius: 16, padding: '14px 18px' }}>
                          <p style={{ color: '#8A8E99', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>{item.label}</p>
                          <p style={{ color: '#F7F8F8', fontSize: 14, fontWeight: 600 }}>{item.value}</p>
                        </div>
                      ))}
                    </div>

                    {/* Bottom row */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                      <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
                        <div>
                          <p style={{ color: '#8A8E99', fontSize: 11, marginBottom: 2 }}>Seats booked</p>
                          <p style={{ color: '#F7F8F8', fontSize: 15, fontWeight: 700 }}>{booking.seats_booked || 1}</p>
                        </div>
                        <div>
                          <p style={{ color: '#8A8E99', fontSize: 11, marginBottom: 2 }}>Total price</p>
                          <p style={{ color: '#F2D8A7', fontSize: 18, fontWeight: 800 }}>{booking.price} <span style={{ fontSize: 12, color: '#8A8E99' }}>TND</span></p>
                        </div>
                      </div>
                      <Link
                        href={`/chat/${booking.id}?driver_name=${encodeURIComponent(booking.driver_name || '')}`}
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: 8,
                          background: 'rgba(37,99,235,0.12)', border: '1px solid rgba(59,130,246,0.3)',
                          color: '#3B82F6', borderRadius: 14, padding: '12px 22px',
                          fontSize: 14, fontWeight: 700, textDecoration: 'none', transition: 'all 0.2s'
                        }}
                        onMouseOver={e => { e.currentTarget.style.background = 'rgba(37,99,235,0.2)' }}
                        onMouseOut={e => { e.currentTarget.style.background = 'rgba(37,99,235,0.12)' }}
                      >
                        💬 Chat with Driver
                      </Link>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
