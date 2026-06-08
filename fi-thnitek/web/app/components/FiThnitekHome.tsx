'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

/* ── Tunisian cities for the animated ticker ── */
const TICKER_CITIES = [
  'Tunis', 'Sfax', 'Sousse', 'Bizerte', 'Nabeul', 'Monastir', 'Mahdia',
  'Kairouan', 'Gabès', 'Ariana', 'Ben Arous', 'Manouba', 'Zaghouan',
  'Siliana', 'Le Kef', 'Jendouba', 'Béja', 'Gafsa', 'Sidi Bouzid',
  'Kasserine', 'Tozeur', 'Kebili', 'Tataouine', 'Médenine',
]

/* ── Features ── */
const FEATURES = [
  {
    emoji: '🗺️',
    title: 'Waypoint Routing',
    desc: 'Book any city segment along a driver\'s route — not just start to end.',
  },
  {
    emoji: '🪪',
    title: 'CIN Verification',
    desc: 'Every driver\'s national ID is verified. Ride with confidence.',
  },
  {
    emoji: '👩',
    title: 'Women-Only Trips',
    desc: 'Exclusive safe trips created and reserved for female passengers.',
  },
  {
    emoji: '💳',
    title: 'Cash & D17',
    desc: 'Supports cash and Tunisia\'s D17 digital wallet natively.',
  },
  {
    emoji: '💬',
    title: 'Real-Time Chat',
    desc: 'Instant WebSocket messaging between driver and passengers.',
  },
  {
    emoji: '⭐',
    title: 'Trust Score',
    desc: 'Dynamic trust ratings earned through ratings, reviews and history.',
  },
]

/* ── How it works ── */
const STEPS = [
  { num: '01', title: 'Search a Route', desc: 'Enter your city, destination, date and seats.' },
  { num: '02', title: 'Pick Your Ride', desc: 'Browse verified drivers with prices and trust scores.' },
  { num: '03', title: 'Book & Chat', desc: 'One tap to book, then chat with your driver instantly.' },
  { num: '04', title: 'Travel Smart', desc: 'Meet at the point, ride comfortably, pay on arrival.' },
]

/* ── Stats ── */
const STATS = [
  { value: '24', unit: 'Governorates', label: 'across Tunisia' },
  { value: '100%', unit: 'OTP Verified', label: 'phone-based auth' },
  { value: '4-step', unit: 'Booking Flow', label: 'search to seat' },
  { value: 'Real-time', unit: 'Live Chat', label: 'driver messaging' },
]

/* ── Animated counter hook ── */
function useCountUp(target: number, duration = 1200) {
  const [count, setCount] = useState(0)
  const rafRef = useRef<number>(0)
  useEffect(() => {
    const start = performance.now()
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      setCount(Math.floor(progress * target))
      if (progress < 1) rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [target, duration])
  return count
}

/* ── Intersection observer for reveal ── */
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

/* ── 3D Card tilt ── */
function useTilt() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width - 0.5
      const y = (e.clientY - rect.top) / rect.height - 0.5
      el.style.transform = `perspective(1000px) rotateX(${-y * 12}deg) rotateY(${x * 12}deg) scale(1.02)`
    }
    const onLeave = () => { el.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)' }
    el.addEventListener('mousemove', onMove)
    el.addEventListener('mouseleave', onLeave)
    return () => { el.removeEventListener('mousemove', onMove); el.removeEventListener('mouseleave', onLeave) }
  }, [])
  return ref
}

/* ── Animated Route SVG ── */
function AnimatedRoute() {
  const stops = [
    { label: 'Tunis', y: 40 },
    { label: 'Hammamet', y: 120 },
    { label: 'Sousse', y: 200 },
    { label: 'Sfax', y: 280 },
  ]
  return (
    <svg width="200" height="320" viewBox="0 0 200 320" className="mx-auto">
      {/* Animated dashed path */}
      <line
        x1="100" y1="40" x2="100" y2="290"
        stroke="rgba(222,126,81,0.25)" strokeWidth="2"
        strokeDasharray="6 4"
      />
      <line
        x1="100" y1="40" x2="100" y2="290"
        stroke="url(#routeGrad)" strokeWidth="2.5"
        strokeDasharray="8 4"
        className="route-line"
      />
      <defs>
        <linearGradient id="routeGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DE7E51" />
          <stop offset="100%" stopColor="#F2D8A7" />
        </linearGradient>
      </defs>
      {stops.map((stop, i) => (
        <g key={i}>
          {/* Glow circle */}
          <circle cx="100" cy={stop.y} r="10" fill="rgba(222,126,81,0.15)" />
          {/* Main dot */}
          <circle
            cx="100" cy={stop.y} r="6"
            fill={i === 0 ? '#DE7E51' : i === stops.length - 1 ? '#F2D8A7' : '#251F19'}
            stroke="#DE7E51" strokeWidth="2"
            style={{ animation: `route-dot 2s ease-in-out ${i * 0.4}s infinite` }}
          />
          {/* City label */}
          <rect x="116" y={stop.y - 11} width="72" height="22" rx="8"
            fill="rgba(34,36,41,0.9)" stroke="rgba(222,126,81,0.2)" strokeWidth="1" />
          <text x="152" y={stop.y + 4} textAnchor="middle"
            fontSize="11" fontWeight="600" fill="#F7F8F8" fontFamily="Inter, sans-serif">
            {stop.label}
          </text>
        </g>
      ))}
    </svg>
  )
}

/* ── Main Hero Card ── */
function HeroCard({ tiltRef }: { tiltRef: React.RefObject<HTMLDivElement> }) {
  return (
    <div
      ref={tiltRef}
      style={{ transition: 'transform 0.15s ease' }}
      className="relative w-full max-w-[500px] mx-auto"
    >
      {/* Outer glow */}
      <div className="absolute -inset-4 rounded-[50px] blur-3xl"
        style={{ background: 'radial-gradient(ellipse, rgba(222,126,81,0.18) 0%, transparent 70%)' }} />

      <div className="relative rounded-[40px] overflow-hidden glass-card"
        style={{ boxShadow: '0 40px 100px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)' }}>

        {/* Header bar */}
        <div style={{ background: 'rgba(34,36,41,0.95)', borderBottom: '1px solid rgba(222,126,81,0.12)', padding: '20px 24px' }}
          className="flex items-center justify-between">
          <div>
            <p style={{ color: '#8A8E99', fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>Live Route</p>
            <h3 style={{ color: '#F7F8F8', fontSize: 20, fontWeight: 800 }}>Tunis → Sfax</h3>
          </div>
          <div style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 12, padding: '6px 14px', display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#22c55e', animation: 'pulse 1.5s infinite' }} />
            <span style={{ color: '#22c55e', fontSize: 12, fontWeight: 700 }}>Live</span>
          </div>
        </div>

        {/* Route visualization */}
        <div style={{ background: '#18191C', padding: '24px' }}>
          <AnimatedRoute />
        </div>

        {/* Footer bar */}
        <div style={{ background: 'rgba(34,36,41,0.95)', borderTop: '1px solid rgba(222,126,81,0.12)', padding: '20px 24px' }}
          className="grid grid-cols-3 gap-4">
          {[
            { label: 'Price', value: '18 TND', color: '#F2D8A7' },
            { label: 'Seats', value: '3 left', color: '#F7F8F8' },
            { label: 'Trust', value: '92 ★', color: '#DE7E51' },
          ].map((item) => (
            <div key={item.label} style={{ textAlign: 'center' }}>
              <p style={{ color: '#8A8E99', fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>{item.label}</p>
              <p style={{ color: item.color, fontSize: 16, fontWeight: 800 }}>{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Floating badge 1 */}
      <div
        className="absolute animate-float-slow"
        style={{ top: -24, left: -24, background: 'rgba(34,36,41,0.95)', border: '1px solid rgba(222,126,81,0.25)', backdropFilter: 'blur(16px)', borderRadius: 20, padding: '12px 18px', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
        <p style={{ color: '#8A8E99', fontSize: 10, marginBottom: 3 }}>CIN Verified</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 14 }}>🪪</span>
          <span style={{ color: '#22c55e', fontSize: 13, fontWeight: 700 }}>Approved ✓</span>
        </div>
      </div>

      {/* Floating badge 2 */}
      <div
        className="absolute animate-float-medium"
        style={{ bottom: -24, right: -24, background: 'rgba(34,36,41,0.95)', border: '1px solid rgba(222,126,81,0.25)', backdropFilter: 'blur(16px)', borderRadius: 20, padding: '12px 18px', boxShadow: '0 8px 32px rgba(0,0,0,0.4)', animationDelay: '-2s' }}>
        <p style={{ color: '#8A8E99', fontSize: 10, marginBottom: 3 }}>Women Only</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 14 }}>👩</span>
          <span style={{ color: '#DE7E51', fontSize: 13, fontWeight: 700 }}>Safe Trip</span>
        </div>
      </div>

      {/* Floating badge 3 */}
      <div
        className="absolute animate-float-slow"
        style={{ top: '50%', right: -32, transform: 'translateY(-50%)', background: 'rgba(34,36,41,0.95)', border: '1px solid rgba(212,165,116,0.25)', backdropFilter: 'blur(16px)', borderRadius: 20, padding: '10px 16px', boxShadow: '0 8px 32px rgba(0,0,0,0.4)', animationDelay: '-4s' }}>
        <p style={{ color: '#8A8E99', fontSize: 10, marginBottom: 3 }}>Payment</p>
        <p style={{ color: '#F2D8A7', fontSize: 12, fontWeight: 700 }}>💳 Cash & D17</p>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════ */
export default function FiThnitekHome() {
  const tiltRef = useTilt()
  const featuresRef = useReveal()
  const stepsRef = useReveal()
  const statsRef = useReveal()
  const ctaRef = useReveal()

  const [heroVisible, setHeroVisible] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setHeroVisible(true), 100)
    return () => clearTimeout(t)
  }, [])

  return (
    <div style={{ minHeight: '100vh', background: '#18191C', color: '#F7F8F8', overflow: 'hidden' }}>

      {/* ── Ambient background orbs ── */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
        <div className="animate-blob" style={{
          position: 'absolute', width: 600, height: 600, borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(222,126,81,0.08) 0%, transparent 70%)',
          top: -200, left: -200
        }} />
        <div className="animate-blob" style={{
          position: 'absolute', width: 500, height: 500, borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(212,165,116,0.06) 0%, transparent 70%)',
          bottom: -150, right: -150, animationDelay: '-4s'
        }} />
        <div style={{
          position: 'absolute', width: 300, height: 300, borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(222,126,81,0.05) 0%, transparent 70%)',
          top: '40%', right: '20%'
        }} />
        {/* Grid pattern */}
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.03,
          backgroundImage: 'linear-gradient(rgba(222,126,81,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(222,126,81,0.8) 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} />
      </div>

      {/* ══ HERO SECTION ══ */}
      <section style={{ position: 'relative', zIndex: 10, padding: '100px 40px 120px', maxWidth: 1280, margin: '0 auto' }}>
        <div className="grid lg:grid-cols-2 gap-20 items-center">

          {/* Left content */}
          <div style={{
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible ? 'translateY(0)' : 'translateY(40px)',
            transition: 'all 1s cubic-bezier(0.16, 1, 0.3, 1)'
          }}>
            {/* Badge */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 10,
              background: 'rgba(222,126,81,0.08)', border: '1px solid rgba(222,126,81,0.2)',
              borderRadius: 100, padding: '8px 20px', marginBottom: 32,
              backdropFilter: 'blur(12px)'
            }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#DE7E51', animation: 'pulse 1.5s infinite' }} />
              <span style={{ color: '#8A8E99', fontSize: 13, fontWeight: 600 }}>Tunisia's Next-Generation Carpooling</span>
            </div>

            {/* Heading */}
            <h1 style={{ fontSize: 'clamp(48px, 6vw, 84px)', fontWeight: 900, lineHeight: 1.02, letterSpacing: '-0.03em', marginBottom: 28 }}>
              Travel Smarter.<br />
              <span className="gradient-text-animated">Fi Thnitek.</span>
            </h1>

            <p style={{ fontSize: 18, color: '#8A8E99', lineHeight: 1.7, maxWidth: 500, marginBottom: 40 }}>
              The future of inter-city travel in Tunisia. Secure rides, waypoint booking, women-only trips, and real-time driver chat — all in one platform.
            </p>

            {/* CTA Buttons */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 56 }}>
              <Link href="/search" className="btn-primary" style={{ fontSize: 16, display: 'inline-block', textDecoration: 'none' }}>
                🚗 Find a Ride
              </Link>
              <Link href="/post-trip" className="btn-secondary" style={{ fontSize: 16, display: 'inline-block', textDecoration: 'none' }}>
                Post Your Trip →
              </Link>
            </div>

            {/* Stats row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              {[
                { val: '24', label: 'Governorates' },
                { val: '100%', label: 'OTP Auth' },
                { val: '4 Steps', label: 'To Book' },
              ].map((s, i) => (
                <div key={i} style={{
                  background: 'rgba(34,36,41,0.6)', border: '1px solid rgba(222,126,81,0.12)',
                  borderRadius: 20, padding: '18px 16px', backdropFilter: 'blur(12px)',
                  textAlign: 'center'
                }}>
                  <p style={{ fontSize: 26, fontWeight: 900, color: '#DE7E51', marginBottom: 4 }}>{s.val}</p>
                  <p style={{ fontSize: 11, color: '#8A8E99', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: 3D hero card */}
          <div style={{
            display: 'flex', justifyContent: 'center', paddingRight: 40,
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible ? 'translateX(0)' : 'translateX(60px)',
            transition: 'all 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.2s'
          }}>
            <HeroCard tiltRef={tiltRef as React.RefObject<HTMLDivElement>} />
          </div>
        </div>
      </section>

      {/* ── City ticker ── */}
      <div style={{ position: 'relative', zIndex: 10, borderTop: '1px solid rgba(222,126,81,0.1)', borderBottom: '1px solid rgba(222,126,81,0.1)', padding: '18px 0', overflow: 'hidden', background: 'rgba(34,36,41,0.4)' }}>
        <div className="ticker-inner" style={{ gap: 0 }}>
          {[...TICKER_CITIES, ...TICKER_CITIES].map((city, i) => (
            <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 20, padding: '0 24px', color: '#8A8E99', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap' }}>
              <span style={{ color: '#DE7E51', fontSize: 8 }}>●</span>
              {city}
            </span>
          ))}
        </div>
      </div>

      {/* ══ FEATURES ══ */}
      <section style={{ position: 'relative', zIndex: 10, padding: '100px 40px', maxWidth: 1280, margin: '0 auto' }}>
        <div ref={featuresRef} className="reveal" style={{ textAlign: 'center', marginBottom: 64 }}>
          <p style={{ color: '#DE7E51', fontSize: 12, fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: 16 }}>Why Fi Thnitek</p>
          <h2 style={{ fontSize: 'clamp(36px, 4vw, 56px)', fontWeight: 900, letterSpacing: '-0.02em', marginBottom: 16 }}>
            Built for Tunisia.<br />
            <span className="gradient-text">Designed for the future.</span>
          </h2>
          <p style={{ color: '#8A8E99', fontSize: 17, maxWidth: 520, margin: '0 auto', lineHeight: 1.6 }}>
            Every feature is crafted around how Tunisians actually travel — from payment to trust.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
          {FEATURES.map((f, i) => (
            <div key={i} className="glass-card glass-card-hover" style={{ borderRadius: 28, padding: 32, position: 'relative', overflow: 'hidden' }}>
              {/* Corner glow */}
              <div style={{ position: 'absolute', top: -20, right: -20, width: 100, height: 100, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(222,126,81,0.12), transparent)', pointerEvents: 'none' }} />
              <div style={{ fontSize: 40, marginBottom: 20 }}>{f.emoji}</div>
              <h3 style={{ fontSize: 22, fontWeight: 800, color: '#F7F8F8', marginBottom: 12 }}>{f.title}</h3>
              <p style={{ color: '#8A8E99', lineHeight: 1.7, fontSize: 15 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══ HOW IT WORKS ══ */}
      <section style={{ position: 'relative', zIndex: 10, padding: '80px 40px', background: 'rgba(34,36,41,0.3)', borderTop: '1px solid rgba(222,126,81,0.08)', borderBottom: '1px solid rgba(222,126,81,0.08)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div ref={stepsRef} className="reveal" style={{ textAlign: 'center', marginBottom: 64 }}>
            <p style={{ color: '#DE7E51', fontSize: 12, fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: 16 }}>Simple Process</p>
            <h2 style={{ fontSize: 'clamp(36px, 4vw, 52px)', fontWeight: 900, letterSpacing: '-0.02em' }}>
              How it <span className="gradient-text">works</span>
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 32, position: 'relative' }}>
            {/* Connector line */}
            <div style={{ position: 'absolute', top: 28, left: '12.5%', right: '12.5%', height: 2, background: 'linear-gradient(90deg, #DE7E51, #F2D8A7)', opacity: 0.2, display: 'none' }} className="lg:block" />

            {STEPS.map((step, i) => (
              <div key={i} style={{ textAlign: 'center', padding: '0 16px' }}>
                {/* Number circle */}
                <div style={{
                  width: 56, height: 56, borderRadius: '50%', margin: '0 auto 20px',
                  background: i === 0 ? '#DE7E51' : 'rgba(222,126,81,0.1)',
                  border: '2px solid rgba(222,126,81,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 16, fontWeight: 900, color: i === 0 ? '#F7F8F8' : '#DE7E51',
                  boxShadow: i === 0 ? '0 0 30px rgba(222,126,81,0.4)' : 'none'
                }}>
                  {step.num}
                </div>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: '#F7F8F8', marginBottom: 10 }}>{step.title}</h3>
                <p style={{ color: '#8A8E99', lineHeight: 1.6, fontSize: 14 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ TRUST SECTION ══ */}
      <section style={{ position: 'relative', zIndex: 10, padding: '100px 40px', maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}>
          {/* Left text */}
          <div ref={statsRef} className="reveal">
            <p style={{ color: '#DE7E51', fontSize: 12, fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: 16 }}>Trust & Safety</p>
            <h2 style={{ fontSize: 'clamp(32px, 3.5vw, 52px)', fontWeight: 900, letterSpacing: '-0.02em', marginBottom: 24, lineHeight: 1.1 }}>
              Safety isn't<br />
              a feature.<br />
              <span className="gradient-text">It's the foundation.</span>
            </h2>
            <p style={{ color: '#8A8E99', fontSize: 16, lineHeight: 1.7, marginBottom: 36, maxWidth: 420 }}>
              From CIN verification to trust scores, women-only mode to OTP phone auth — every layer of Fi Thnitek is engineered for safety.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[
                { icon: '🪪', text: 'CIN identity verified by the system' },
                { icon: '📱', text: 'OTP login — no passwords, no leaks' },
                { icon: '⭐', text: 'Trust score built from ride history' },
                { icon: '👩', text: 'Women-only trips for safe female travel' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(34,36,41,0.5)', border: '1px solid rgba(222,126,81,0.12)', borderRadius: 16, padding: '14px 20px' }}>
                  <span style={{ fontSize: 22 }}>{item.icon}</span>
                  <span style={{ color: '#F7F8F8', fontSize: 14, fontWeight: 500 }}>{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right stats grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {STATS.map((s, i) => (
              <div key={i} className="glass-card animate-pulse-glow" style={{
                borderRadius: 28, padding: '32px 24px', textAlign: 'center',
                animationDelay: `${i * 0.7}s`,
                boxShadow: '0 0 40px rgba(222,126,81,0.05)'
              }}>
                <p style={{ fontSize: 'clamp(22px, 3vw, 32px)', fontWeight: 900, color: '#DE7E51', marginBottom: 6 }}>{s.value}</p>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#F7F8F8', marginBottom: 4 }}>{s.unit}</p>
                <p style={{ fontSize: 11, color: '#8A8E99' }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CTA SECTION ══ */}
      <section style={{ position: 'relative', zIndex: 10, padding: '80px 40px 120px', maxWidth: 1280, margin: '0 auto' }}>
        <div ref={ctaRef} className="reveal" style={{
          background: 'linear-gradient(135deg, rgba(222,126,81,0.15) 0%, rgba(212,165,116,0.08) 100%)',
          border: '1px solid rgba(222,126,81,0.25)',
          borderRadius: 40, padding: '72px 60px', textAlign: 'center',
          backdropFilter: 'blur(20px)', position: 'relative', overflow: 'hidden'
        }}>
          {/* BG decoration */}
          <div style={{ position: 'absolute', top: -60, left: -60, width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(222,126,81,0.15), transparent)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: -40, right: -40, width: 240, height: 240, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(212,165,116,0.1), transparent)', pointerEvents: 'none' }} />

          <p style={{ color: '#DE7E51', fontSize: 12, fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: 20 }}>Start Now</p>
          <h2 style={{ fontSize: 'clamp(36px, 5vw, 64px)', fontWeight: 900, letterSpacing: '-0.03em', marginBottom: 20, lineHeight: 1.05 }}>
            Ready to ride smarter?
          </h2>
          <p style={{ color: '#8A8E99', fontSize: 18, marginBottom: 44, maxWidth: 480, margin: '0 auto 44px' }}>
            Join Fi Thnitek and experience Tunisia's most trusted carpooling platform.
          </p>
          <div style={{ display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/search" className="btn-primary" style={{ fontSize: 17, display: 'inline-block', textDecoration: 'none', padding: '18px 40px' }}>
              🚗 Find a Ride Now
            </Link>
            <Link href="/auth/login" className="btn-secondary" style={{ fontSize: 17, display: 'inline-block', textDecoration: 'none', padding: '18px 40px' }}>
              Sign In Free
            </Link>
          </div>
        </div>
      </section>

      {/* ══ FOOTER ══ */}
      <footer style={{ position: 'relative', zIndex: 10, borderTop: '1px solid rgba(222,126,81,0.1)', padding: '40px', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 16 }}>
          <span style={{ fontSize: 24 }}>🚗</span>
          <span style={{ fontSize: 18, fontWeight: 800, color: '#F7F8F8' }}>Fi <span style={{ color: '#DE7E51' }}>Thnitek</span></span>
        </div>
        <p style={{ color: '#8A8E99', fontSize: 13 }}>© 2025 Fi Thnitek — Tunisia's premium carpooling platform.</p>
        <div style={{ display: 'flex', gap: 24, justifyContent: 'center', marginTop: 20 }}>
          {[['Search Trips', '/search'], ['Post a Trip', '/post-trip'], ['My Bookings', '/bookings'], ['Login', '/auth/login']].map(([label, href]) => (
            <Link key={href} href={href} style={{ color: '#8A8E99', fontSize: 13, textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseOver={e => (e.currentTarget.style.color = '#DE7E51')}
              onMouseOut={e => (e.currentTarget.style.color = '#8A8E99')}>
              {label}
            </Link>
          ))}
        </div>
      </footer>
    </div>
  )
}
