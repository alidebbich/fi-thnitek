'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import Link from 'next/link'

/* ─────────────────────────────────────────────────────
   DATA
───────────────────────────────────────────────────── */
const TICKER_CITIES = [
  'Tunis', 'Sfax', 'Sousse', 'Bizerte', 'Nabeul', 'Monastir', 'Mahdia',
  'Kairouan', 'Gabès', 'Ariana', 'Ben Arous', 'Manouba', 'Zaghouan',
  'Siliana', 'Le Kef', 'Jendouba', 'Béja', 'Gafsa', 'Sidi Bouzid',
  'Kasserine', 'Tozeur', 'Kebili', 'Tataouine', 'Médenine',
]

const FEATURES = [
  {
    icon: '🗺️', title: 'Waypoint Routing',
    desc: 'Book any city segment along a driver\'s route — not just start to end. Maximum flexibility for every passenger.',
    gradient: 'from-[#DE7E51] to-[#EAA57D]',
  },
  {
    icon: '🪪', title: 'CIN Verification',
    desc: 'Every driver\'s national ID is verified before their first trip. Ride with complete confidence.',
    gradient: 'from-[#EAA57D] to-[#F2D8A7]',
  },
  {
    icon: '👩', title: 'Women-Only Trips',
    desc: 'Exclusive safe trips created and reserved for female passengers — a first in Tunisia.',
    gradient: 'from-[#DE7E51] to-[#9D3820]',
  },
  {
    icon: '💳', title: 'Cash & D17',
    desc: 'Supports both cash and Tunisia\'s D17 digital wallet natively — pay how you prefer.',
    gradient: 'from-[#F2D8A7] to-[#C49050]',
  },
  {
    icon: '💬', title: 'Real-Time Chat',
    desc: 'Instant WebSocket messaging between driver and passengers. Coordinate before every ride.',
    gradient: 'from-[#DE7E51] to-[#EAA57D]',
  },
  {
    icon: '⭐', title: 'Trust Score',
    desc: 'Dynamic trust ratings earned through verified ratings, reviews and ride history.',
    gradient: 'from-[#F2D8A7] to-[#EAA57D]',
  },
]

const STEPS = [
  { num: '01', title: 'Search a Route', desc: 'Enter your departure city, destination, date, and number of seats needed.', icon: '🔍' },
  { num: '02', title: 'Pick Your Ride', desc: 'Browse verified drivers with prices, trust scores, and seat availability.', icon: '🚗' },
  { num: '03', title: 'Book & Chat', desc: 'One tap to request a booking, then chat with your driver instantly.', icon: '💬' },
  { num: '04', title: 'Travel Smart', desc: 'Meet at the agreed point, ride comfortably, and pay on arrival.', icon: '✅' },
]

const STATS = [
  { value: '24', label: 'Governorates', sub: 'across Tunisia' },
  { value: '100%', label: 'OTP Verified', sub: 'phone-based auth' },
  { value: '4-step', label: 'Booking Flow', sub: 'search to seat' },
  { value: 'Live', label: 'WebSocket Chat', sub: 'real-time messaging' },
]

const TESTIMONIALS = [
  {
    name: 'Sarra M.',
    city: 'Tunis → Sousse',
    text: 'Finally a carpooling app that feels safe. The women-only option is a game-changer!',
    trust: 98,
    avatar: '👩',
  },
  {
    name: 'Ahmed B.',
    city: 'Sfax → Tunis',
    text: 'Posted my route and had 3 passengers in 20 minutes. Great way to offset fuel costs.',
    trust: 94,
    avatar: '👨',
  },
  {
    name: 'Mariem K.',
    city: 'Bizerte → Tunis',
    text: 'The waypoint booking is brilliant. I can get dropped exactly where I need, not just endpoints.',
    trust: 91,
    avatar: '👩',
  },
]

/* ─────────────────────────────────────────────────────
   HOOKS
───────────────────────────────────────────────────── */
function useReveal() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) el.classList.add('visible') },
      { threshold: 0.1 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  return ref
}

function useTilt() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width - 0.5
      const y = (e.clientY - rect.top) / rect.height - 0.5
      el.style.transform = `perspective(1200px) rotateX(${-y * 14}deg) rotateY(${x * 14}deg) scale(1.03)`
    }
    const onLeave = () => { el.style.transform = 'perspective(1200px) rotateX(0) rotateY(0) scale(1)' }
    el.addEventListener('mousemove', onMove)
    el.addEventListener('mouseleave', onLeave)
    return () => { el.removeEventListener('mousemove', onMove); el.removeEventListener('mouseleave', onLeave) }
  }, [])
  return ref
}

/* ─────────────────────────────────────────────────────
   PARTICLES BACKGROUND
───────────────────────────────────────────────────── */
function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = canvas.width = window.innerWidth
    let height = canvas.height = window.innerHeight

    const resize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', resize)

    const particles: { x: number; y: number; vx: number; vy: number; r: number; alpha: number }[] = []
    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.5 + 0.5,
        alpha: Math.random() * 0.5 + 0.1,
      })
    }

    let raf = 0
    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = width
        if (p.x > width) p.x = 0
        if (p.y < 0) p.y = height
        if (p.y > height) p.y = 0

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(222,126,81,${p.alpha})`
        ctx.fill()
      })

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 120) {
            ctx.beginPath()
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.strokeStyle = `rgba(222,126,81,${0.07 * (1 - dist / 120)})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        }
      }
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, opacity: 0.6 }}
    />
  )
}

/* ─────────────────────────────────────────────────────
   ANIMATED ROUTE SVG
───────────────────────────────────────────────────── */
function AnimatedRoute() {
  const stops = [
    { label: 'Tunis', sub: 'Departure', y: 44 },
    { label: 'Hammamet', sub: 'Stop', y: 124 },
    { label: 'Sousse', sub: 'Stop', y: 204 },
    { label: 'Sfax', sub: 'Arrival', y: 284 },
  ]
  return (
    <svg width="210" height="330" viewBox="0 0 210 330" className="mx-auto">
      <defs>
        <linearGradient id="rg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DE7E51" />
          <stop offset="100%" stopColor="#F2D8A7" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {/* Background track */}
      <line x1="105" y1="44" x2="105" y2="294" stroke="rgba(222,126,81,0.12)" strokeWidth="2" strokeDasharray="6 4" />
      {/* Animated track */}
      <line x1="105" y1="44" x2="105" y2="294" stroke="url(#rg)" strokeWidth="2.5" strokeDasharray="8 4" className="route-line" filter="url(#glow)" />
      {stops.map((stop, i) => (
        <g key={i}>
          <circle cx="105" cy={stop.y} r="14" fill="rgba(222,126,81,0.08)" />
          <circle cx="105" cy={stop.y} r="7"
            fill={i === 0 ? '#DE7E51' : i === stops.length - 1 ? '#F2D8A7' : '#251F19'}
            stroke="#DE7E51" strokeWidth="2.5"
            style={{ animation: `route-dot 2s ease-in-out ${i * 0.5}s infinite` }}
            filter="url(#glow)"
          />
          <rect x="125" y={stop.y - 14} width="76" height="28" rx="10"
            fill="rgba(15,12,10,0.92)" stroke="rgba(222,126,81,0.2)" strokeWidth="1" />
          <text x="163" y={stop.y + 1} textAnchor="middle" fontSize="11" fontWeight="700" fill="#F7F8F8" fontFamily="Inter, sans-serif">
            {stop.label}
          </text>
          <text x="163" y={stop.y + 13} textAnchor="middle" fontSize="8.5" fill="#8A8E99" fontFamily="Inter, sans-serif">
            {stop.sub}
          </text>
        </g>
      ))}
    </svg>
  )
}

/* ─────────────────────────────────────────────────────
   HERO CARD  (3-D tilt)
───────────────────────────────────────────────────── */
function HeroCard({ tiltRef }: { tiltRef: React.RefObject<HTMLDivElement> }) {
  return (
    <div ref={tiltRef} style={{ transition: 'transform 0.15s ease', position: 'relative', width: '100%', maxWidth: 500 }}>
      {/* Outer glow */}
      <div style={{
        position: 'absolute', inset: -24, borderRadius: 60, filter: 'blur(40px)',
        background: 'radial-gradient(ellipse, rgba(222,126,81,0.22) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{
        borderRadius: 44, overflow: 'hidden',
        boxShadow: '0 48px 120px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.07)',
        background: 'rgba(34,36,41,0.92)',
        border: '1px solid rgba(222,126,81,0.18)',
        backdropFilter: 'blur(24px)',
      }}>
        {/* Header */}
        <div style={{ background: 'rgba(15,12,10,0.95)', borderBottom: '1px solid rgba(222,126,81,0.12)', padding: '22px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ color: '#8A8E99', fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 5 }}>Live Route</p>
            <h3 style={{ color: '#F7F8F8', fontSize: 22, fontWeight: 900, letterSpacing: '-0.02em' }}>Tunis → Sfax</h3>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)', borderRadius: 14, padding: '7px 16px' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e', animation: 'pulse 1.5s infinite', boxShadow: '0 0 8px rgba(34,197,94,0.6)' }} />
            <span style={{ color: '#22c55e', fontSize: 12, fontWeight: 700 }}>Live</span>
          </div>
        </div>

        {/* Route visual */}
        <div style={{ background: '#0a0806', padding: '28px 24px' }}>
          <AnimatedRoute />
        </div>

        {/* Footer stats */}
        <div style={{ background: 'rgba(15,12,10,0.95)', borderTop: '1px solid rgba(222,126,81,0.12)', padding: '22px 28px', display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
          {[
            { label: 'Price', value: '18 TND', color: '#F2D8A7' },
            { label: 'Seats', value: '3 left', color: '#F7F8F8' },
            { label: 'Trust', value: '92 ★', color: '#DE7E51' },
          ].map(item => (
            <div key={item.label} style={{ textAlign: 'center' }}>
              <p style={{ color: '#8A8E99', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 5 }}>{item.label}</p>
              <p style={{ color: item.color, fontSize: 18, fontWeight: 900 }}>{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Floating badges */}
      <div className="animate-float-slow" style={{
        position: 'absolute', top: -28, left: -28,
        background: 'rgba(15,12,10,0.95)', border: '1px solid rgba(222,126,81,0.3)',
        backdropFilter: 'blur(20px)', borderRadius: 22, padding: '13px 20px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
      }}>
        <p style={{ color: '#8A8E99', fontSize: 9, marginBottom: 4, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>CIN Verified</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <span style={{ fontSize: 15 }}>🪪</span>
          <span style={{ color: '#22c55e', fontSize: 13, fontWeight: 700 }}>Approved ✓</span>
        </div>
      </div>

      <div className="animate-float-medium" style={{
        position: 'absolute', bottom: -28, right: -28, animationDelay: '-2.5s',
        background: 'rgba(15,12,10,0.95)', border: '1px solid rgba(222,126,81,0.3)',
        backdropFilter: 'blur(20px)', borderRadius: 22, padding: '13px 20px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
      }}>
        <p style={{ color: '#8A8E99', fontSize: 9, marginBottom: 4, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Women Only</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <span style={{ fontSize: 15 }}>👩</span>
          <span style={{ color: '#DE7E51', fontSize: 13, fontWeight: 700 }}>Safe Trip</span>
        </div>
      </div>

      <div className="animate-float-slow" style={{
        position: 'absolute', top: '48%', right: -36, transform: 'translateY(-50%)', animationDelay: '-4.5s',
        background: 'rgba(15,12,10,0.95)', border: '1px solid rgba(212,165,116,0.3)',
        backdropFilter: 'blur(20px)', borderRadius: 22, padding: '11px 18px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
      }}>
        <p style={{ color: '#8A8E99', fontSize: 9, marginBottom: 4, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Payment</p>
        <p style={{ color: '#F2D8A7', fontSize: 13, fontWeight: 700 }}>💳 Cash & D17</p>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────
   TESTIMONIAL CARD
───────────────────────────────────────────────────── */
function TestimonialCard({ t, delay }: { t: typeof TESTIMONIALS[0]; delay: number }) {
  const ref = useReveal()
  return (
    <div ref={ref} className="reveal" style={{ animationDelay: `${delay}s` }}>
      <div
        className="glass-card glass-card-hover"
        style={{ borderRadius: 28, padding: 28, height: '100%', display: 'flex', flexDirection: 'column', gap: 20 }}
      >
        {/* Quote */}
        <div style={{ color: '#DE7E51', fontSize: 36, lineHeight: 1, fontWeight: 900, opacity: 0.4 }}>"</div>
        <p style={{ color: '#F7F8F8', fontSize: 15, lineHeight: 1.7, flex: 1 }}>{t.text}</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 44, height: 44, borderRadius: '50%',
            background: 'rgba(222,126,81,0.15)', border: '2px solid rgba(222,126,81,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
          }}>
            {t.avatar}
          </div>
          <div>
            <p style={{ color: '#F7F8F8', fontWeight: 700, fontSize: 14 }}>{t.name}</p>
            <p style={{ color: '#8A8E99', fontSize: 12, marginTop: 2 }}>{t.city}</p>
          </div>
          <div style={{ marginLeft: 'auto', background: 'rgba(222,126,81,0.12)', border: '1px solid rgba(222,126,81,0.25)', borderRadius: 10, padding: '4px 12px' }}>
            <span style={{ color: '#DE7E51', fontSize: 12, fontWeight: 700 }}>{t.trust} ★</span>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────────────── */
export default function HomePage() {
  const tiltRef = useTilt()
  const featuresRef = useReveal()
  const stepsRef = useReveal()
  const trustRef = useReveal()
  const testimonialsRef = useReveal()
  const ctaRef = useReveal()

  const [heroVisible, setHeroVisible] = useState(false)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const t = setTimeout(() => setHeroVisible(true), 80)
    return () => clearTimeout(t)
  }, [])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    setMousePos({ x: e.clientX, y: e.clientY })
  }, [])

  return (
    <div
      onMouseMove={handleMouseMove}
      style={{ minHeight: '100vh', background: '#18191C', color: '#F7F8F8', overflowX: 'hidden' }}
    >
      {/* Particles */}
      <ParticleField />

      {/* Ambient background */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
        <div className="animate-blob" style={{
          position: 'absolute', width: 800, height: 800, borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(222,126,81,0.07) 0%, transparent 70%)',
          top: -300, left: -300,
        }} />
        <div className="animate-blob" style={{
          position: 'absolute', width: 600, height: 600, borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(212,165,116,0.06) 0%, transparent 70%)',
          bottom: -200, right: -200, animationDelay: '-5s',
        }} />
        {/* Subtle cursor glow */}
        <div style={{
          position: 'fixed',
          width: 600, height: 600,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(222,126,81,0.04) 0%, transparent 60%)',
          left: mousePos.x - 300, top: mousePos.y - 300,
          pointerEvents: 'none',
          transition: 'left 0.6s ease, top 0.6s ease',
        }} />
        {/* Grid */}
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.025,
          backgroundImage: 'linear-gradient(rgba(222,126,81,1) 1px, transparent 1px), linear-gradient(90deg, rgba(222,126,81,1) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }} />
      </div>

      {/* ══ HERO ══ */}
      <section style={{ position: 'relative', zIndex: 10, padding: '110px 40px 130px', maxWidth: 1320, margin: '0 auto' }}>
        <div className="grid lg:grid-cols-2 gap-24 items-center">

          {/* Left text */}
          <div style={{
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible ? 'translateY(0)' : 'translateY(48px)',
            transition: 'all 1.1s cubic-bezier(0.16, 1, 0.3, 1)',
          }}>
            {/* Badge */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 10,
              background: 'rgba(222,126,81,0.07)', border: '1px solid rgba(222,126,81,0.18)',
              borderRadius: 100, padding: '9px 22px', marginBottom: 36,
              backdropFilter: 'blur(16px)',
            }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#DE7E51', animation: 'pulse 1.5s infinite', boxShadow: '0 0 8px rgba(222,126,81,0.6)' }} />
              <span style={{ color: '#8A8E99', fontSize: 13, fontWeight: 600 }}>Tunisia's Next-Generation Carpooling</span>
            </div>

            {/* Heading */}
            <h1 style={{ fontSize: 'clamp(52px, 6.5vw, 90px)', fontWeight: 900, lineHeight: 1.01, letterSpacing: '-0.03em', marginBottom: 30 }}>
              Travel Smarter.<br />
              <span className="gradient-text-animated">Fi Thnitek.</span>
            </h1>

            <p style={{ fontSize: 18, color: '#8A8E99', lineHeight: 1.75, maxWidth: 520, marginBottom: 44 }}>
              The future of inter-city travel in Tunisia. Secure rides, waypoint booking,
              women-only trips, and real-time driver chat — all in one platform.
            </p>

            {/* CTAs */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 60 }}>
              <Link href="/search" className="btn-primary" style={{ fontSize: 16, display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
                🚗 Find a Ride
              </Link>
              <Link href="/post-trip" className="btn-secondary" style={{ fontSize: 16, display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
                Post Your Trip →
              </Link>
            </div>

            {/* Mini stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              {[
                { val: '24', label: 'Governorates' },
                { val: '100%', label: 'OTP Auth' },
                { val: '4 Steps', label: 'To Book' },
              ].map((s, i) => (
                <div key={i} style={{
                  background: 'rgba(34,36,41,0.7)', border: '1px solid rgba(222,126,81,0.12)',
                  borderRadius: 20, padding: '20px 16px', backdropFilter: 'blur(16px)',
                  textAlign: 'center', transition: 'all 0.3s ease', cursor: 'default',
                }}
                  onMouseOver={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(222,126,81,0.35)'; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-3px)' }}
                  onMouseOut={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(222,126,81,0.12)'; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)' }}
                >
                  <p style={{ fontSize: 28, fontWeight: 900, color: '#DE7E51', marginBottom: 4 }}>{s.val}</p>
                  <p style={{ fontSize: 11, color: '#8A8E99', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: 3D hero card */}
          <div style={{
            display: 'flex', justifyContent: 'center', paddingRight: 48,
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible ? 'translateX(0)' : 'translateX(70px)',
            transition: 'all 1.3s cubic-bezier(0.16, 1, 0.3, 1) 0.25s',
          }}>
            <HeroCard tiltRef={tiltRef as React.RefObject<HTMLDivElement>} />
          </div>
        </div>
      </section>

      {/* ── City ticker ── */}
      <div style={{ position: 'relative', zIndex: 10, borderTop: '1px solid rgba(222,126,81,0.1)', borderBottom: '1px solid rgba(222,126,81,0.1)', padding: '18px 0', background: 'rgba(34,36,41,0.5)', backdropFilter: 'blur(10px)' }}>
        <div className="ticker-wrap">
          <div className="ticker-inner">
            {[...TICKER_CITIES, ...TICKER_CITIES, ...TICKER_CITIES].map((city, i) => (
              <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 18, padding: '0 24px', color: '#8A8E99', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap' }}>
                <span style={{ color: '#DE7E51', fontSize: 6 }}>●</span>
                {city}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ══ FEATURES (About) ══ */}
      <section id="about" style={{ position: 'relative', zIndex: 10, padding: '110px 40px', maxWidth: 1320, margin: '0 auto' }}>
        <div ref={featuresRef} className="reveal" style={{ textAlign: 'center', marginBottom: 72 }}>
          <p style={{ color: '#DE7E51', fontSize: 11, fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', marginBottom: 18 }}>Why Fi Thnitek</p>
          <h2 style={{ fontSize: 'clamp(40px, 4.5vw, 60px)', fontWeight: 900, letterSpacing: '-0.025em', marginBottom: 18, lineHeight: 1.08 }}>
            Built for Tunisia.<br />
            <span className="gradient-text">Designed for the future.</span>
          </h2>
          <p style={{ color: '#8A8E99', fontSize: 17, maxWidth: 540, margin: '0 auto', lineHeight: 1.65 }}>
            Every feature is crafted around how Tunisians actually travel — from payment to trust to safety.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
          {FEATURES.map((f, i) => (
            <div
              key={i}
              className="glass-card glass-card-hover"
              style={{ borderRadius: 32, padding: 36, position: 'relative', overflow: 'hidden' }}
            >
              {/* Corner accent */}
              <div style={{
                position: 'absolute', top: 0, right: 0, width: 120, height: 120,
                background: 'radial-gradient(ellipse at top right, rgba(222,126,81,0.1), transparent)',
                pointerEvents: 'none',
              }} />
              <div style={{
                fontSize: 44, marginBottom: 22,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: 72, height: 72, borderRadius: 24,
                background: 'rgba(222,126,81,0.08)', border: '1px solid rgba(222,126,81,0.15)',
              }}>
                {f.icon}
              </div>
              <h3 style={{ fontSize: 22, fontWeight: 800, color: '#F7F8F8', marginBottom: 14 }}>{f.title}</h3>
              <p style={{ color: '#8A8E99', lineHeight: 1.75, fontSize: 15 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══ HOW IT WORKS ══ */}
      <section style={{ position: 'relative', zIndex: 10, background: 'rgba(34,36,41,0.35)', borderTop: '1px solid rgba(222,126,81,0.08)', borderBottom: '1px solid rgba(222,126,81,0.08)', padding: '100px 40px' }}>
        <div style={{ maxWidth: 1320, margin: '0 auto' }}>
          <div ref={stepsRef} className="reveal" style={{ textAlign: 'center', marginBottom: 72 }}>
            <p style={{ color: '#DE7E51', fontSize: 11, fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', marginBottom: 18 }}>Simple Process</p>
            <h2 style={{ fontSize: 'clamp(40px, 4.5vw, 58px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.08 }}>
              How it <span className="gradient-text">works</span>
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 32, position: 'relative' }}>
            {/* Connector line (desktop only) */}
            <div className="lg:block hidden" style={{
              position: 'absolute', top: 36, left: '12%', right: '12%', height: 2,
              background: 'linear-gradient(90deg, #DE7E51, #F2D8A7, #DE7E51)',
              opacity: 0.2,
            }} />

            {STEPS.map((step, i) => (
              <div key={i} style={{ textAlign: 'center', padding: '0 8px' }}>
                <div style={{
                  width: 72, height: 72, borderRadius: '50%', margin: '0 auto 24px',
                  background: i === 0 ? 'linear-gradient(135deg, #DE7E51, #EAA57D)' : 'rgba(222,126,81,0.08)',
                  border: `2px solid ${i === 0 ? 'transparent' : 'rgba(222,126,81,0.25)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: i === 0 ? '0 0 40px rgba(222,126,81,0.45), 0 0 80px rgba(222,126,81,0.15)' : 'none',
                  flexDirection: 'column',
                }}>
                  <span style={{ fontSize: 24, lineHeight: 1 }}>{step.icon}</span>
                </div>
                <div style={{
                  fontSize: 11, fontWeight: 800, color: '#DE7E51', letterSpacing: '0.12em',
                  textTransform: 'uppercase', marginBottom: 10,
                }}>
                  {step.num}
                </div>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: '#F7F8F8', marginBottom: 12 }}>{step.title}</h3>
                <p style={{ color: '#8A8E99', lineHeight: 1.7, fontSize: 14 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ TRUST & SAFETY ══ */}
      <section id="safety" style={{ position: 'relative', zIndex: 10, padding: '110px 40px', maxWidth: 1320, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 72, alignItems: 'center' }}>
          {/* Left */}
          <div ref={trustRef} className="reveal">
            <p style={{ color: '#DE7E51', fontSize: 11, fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', marginBottom: 18 }}>Trust & Safety</p>
            <h2 style={{ fontSize: 'clamp(36px, 3.8vw, 56px)', fontWeight: 900, letterSpacing: '-0.025em', marginBottom: 24, lineHeight: 1.1 }}>
              Safety isn't<br />a feature.<br />
              <span className="gradient-text">It's the foundation.</span>
            </h2>
            <p style={{ color: '#8A8E99', fontSize: 16, lineHeight: 1.75, marginBottom: 40, maxWidth: 440 }}>
              From CIN verification to trust scores, women-only mode to OTP phone auth — every layer of Fi Thnitek is engineered for safety.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { icon: '🪪', text: 'CIN identity verified by the system', color: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.2)' },
                { icon: '📱', text: 'OTP login — no passwords, no leaks', color: 'rgba(222,126,81,0.08)', border: 'rgba(222,126,81,0.2)' },
                { icon: '⭐', text: 'Trust score built from verified ride history', color: 'rgba(212,165,116,0.08)', border: 'rgba(212,165,116,0.2)' },
                { icon: '👩', text: 'Women-only trips for safe female travel', color: 'rgba(222,126,81,0.08)', border: 'rgba(222,126,81,0.2)' },
              ].map((item, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 18,
                  background: item.color, border: `1px solid ${item.border}`,
                  borderRadius: 18, padding: '16px 22px',
                  transition: 'all 0.2s ease',
                }}
                  onMouseOver={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateX(6px)' }}
                  onMouseOut={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateX(0)' }}
                >
                  <span style={{ fontSize: 24 }}>{item.icon}</span>
                  <span style={{ color: '#F7F8F8', fontSize: 14, fontWeight: 500 }}>{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: stat cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {STATS.map((s, i) => (
              <div
                key={i}
                className="glass-card animate-pulse-glow"
                style={{
                  borderRadius: 28, padding: '36px 24px', textAlign: 'center',
                  animationDelay: `${i * 0.8}s`,
                  boxShadow: '0 0 60px rgba(222,126,81,0.04)',
                  cursor: 'default',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                }}
                onMouseOver={e => {
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-8px) scale(1.02)'
                  ;(e.currentTarget as HTMLDivElement).style.boxShadow = '0 24px 60px rgba(0,0,0,0.4), 0 0 40px rgba(222,126,81,0.12)'
                }}
                onMouseOut={e => {
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0) scale(1)'
                  ;(e.currentTarget as HTMLDivElement).style.boxShadow = '0 0 60px rgba(222,126,81,0.04)'
                }}
              >
                <p style={{ fontSize: 'clamp(24px, 3vw, 34px)', fontWeight: 900, color: '#DE7E51', marginBottom: 8 }}>{s.value}</p>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#F7F8F8', marginBottom: 5 }}>{s.label}</p>
                <p style={{ fontSize: 11, color: '#8A8E99' }}>{s.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ TESTIMONIALS ══ */}
      <section style={{ position: 'relative', zIndex: 10, background: 'rgba(34,36,41,0.35)', borderTop: '1px solid rgba(222,126,81,0.08)', borderBottom: '1px solid rgba(222,126,81,0.08)', padding: '100px 40px' }}>
        <div style={{ maxWidth: 1320, margin: '0 auto' }}>
          <div ref={testimonialsRef} className="reveal" style={{ textAlign: 'center', marginBottom: 64 }}>
            <p style={{ color: '#DE7E51', fontSize: 11, fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', marginBottom: 18 }}>Real Stories</p>
            <h2 style={{ fontSize: 'clamp(36px, 4vw, 52px)', fontWeight: 900, letterSpacing: '-0.025em', lineHeight: 1.08 }}>
              Loved by <span className="gradient-text">Tunisians</span>
            </h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
            {TESTIMONIALS.map((t, i) => (
              <TestimonialCard key={i} t={t} delay={i * 0.15} />
            ))}
          </div>
        </div>
      </section>

      {/* ══ CTA ══ */}
      <section style={{ position: 'relative', zIndex: 10, padding: '100px 40px 130px', maxWidth: 1320, margin: '0 auto' }}>
        <div ref={ctaRef} className="reveal" style={{
          background: 'linear-gradient(135deg, rgba(222,126,81,0.14) 0%, rgba(212,165,116,0.07) 100%)',
          border: '1px solid rgba(222,126,81,0.25)',
          borderRadius: 48, padding: '80px 64px', textAlign: 'center',
          backdropFilter: 'blur(24px)', position: 'relative', overflow: 'hidden',
        }}>
          {/* BG decoration */}
          <div style={{ position: 'absolute', top: -80, left: -80, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(222,126,81,0.14), transparent)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: -60, right: -60, width: 320, height: 320, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(212,165,116,0.1), transparent)', pointerEvents: 'none' }} />

          <p style={{ color: '#DE7E51', fontSize: 11, fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', marginBottom: 24 }}>Start Now</p>
          <h2 style={{ fontSize: 'clamp(40px, 5.5vw, 72px)', fontWeight: 900, letterSpacing: '-0.03em', marginBottom: 20, lineHeight: 1.04 }}>
            Ready to ride smarter?
          </h2>
          <p style={{ color: '#8A8E99', fontSize: 18, marginBottom: 48, maxWidth: 500, margin: '0 auto 48px' }}>
            Join Fi Thnitek and experience Tunisia's most trusted carpooling platform.
          </p>
          <div style={{ display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/search" className="btn-primary" style={{ fontSize: 17, display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none', padding: '20px 44px' }}>
              🚗 Find a Ride Now
            </Link>
            <Link href="/auth/login" className="btn-secondary" style={{ fontSize: 17, display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none', padding: '20px 44px' }}>
              Sign In Free
            </Link>
          </div>
        </div>
      </section>

      {/* ══ FOOTER ══ */}
      <footer style={{ position: 'relative', zIndex: 10, borderTop: '1px solid rgba(222,126,81,0.1)', padding: '48px 40px 40px' }}>
        <div style={{ maxWidth: 1320, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 40, marginBottom: 40 }}>
            {/* Brand */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <span style={{ fontSize: 28 }}>🚗</span>
                <span style={{ fontSize: 20, fontWeight: 900, color: '#F7F8F8' }}>Fi <span style={{ color: '#DE7E51' }}>Thnitek</span></span>
              </div>
              <p style={{ color: '#8A8E99', fontSize: 13, lineHeight: 1.6, maxWidth: 260 }}>
                Tunisia's premium carpooling platform. Safe, verified, and real-time.
              </p>
            </div>

            {/* Links */}
            <div style={{ display: 'flex', gap: 56, flexWrap: 'wrap' }}>
              {[
                { title: 'Rides', links: [['Search Trips', '/search'], ['Post a Trip', '/post-trip']] },
                { title: 'Account', links: [['My Bookings', '/bookings'], ['Sign In', '/auth/login']] },
              ].map(col => (
                <div key={col.title}>
                  <p style={{ color: '#F7F8F8', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 14 }}>{col.title}</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {col.links.map(([label, href]) => (
                      <Link key={href} href={href} style={{ color: '#8A8E99', fontSize: 14, textDecoration: 'none', transition: 'color 0.2s' }}
                        onMouseOver={e => (e.currentTarget.style.color = '#DE7E51')}
                        onMouseOut={e => (e.currentTarget.style.color = '#8A8E99')}>
                        {label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ borderTop: '1px solid rgba(222,126,81,0.08)', paddingTop: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <p style={{ color: '#8A8E99', fontSize: 12 }}>© 2025 Fi Thnitek — Tunisia's premium carpooling platform.</p>
            <p style={{ color: '#6b7280', fontSize: 12 }}>Made with ❤️ for Tunisia</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
