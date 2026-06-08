'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { decodeUser } from '../../lib/auth'
import api from '../../lib/api'
import { UsersPanel, DriversPanel, RouteIntelPanel, PaymentsPanel, VerificationPanel, AIInsightsPanel, SafetyPanel, SettingsPanel } from './components'

// --- Types ---
interface Stats {
  total_users: number
  total_trips: number
  total_bookings: number
  confirmed_bookings: number
  pending_bookings: number
  total_revenue: number
  recent_bookings: any[]
  recent_users: any[]
}

// --- Data Constants ---
const CITIES = [
  { name: 'Tunis', x: 50, y: 15, active: 12 },
  { name: 'Hammamet', x: 62, y: 28, active: 7 },
  { name: 'Nabeul', x: 66, y: 25, active: 5 },
  { name: 'Sousse', x: 64, y: 45, active: 9 },
  { name: 'Sfax', x: 60, y: 65, active: 6 },
]

const ROUTES = [
  { from: 0, to: 1 }, { from: 0, to: 2 }, { from: 0, to: 3 },
  { from: 1, to: 3 }, { from: 3, to: 4 },
]

const ACTIVITY_FEED = [
  { type: 'booking', msg: 'New booking: Tunis → Sousse', time: '2s ago', color: '#F2D8A7', icon: '📍' },
  { type: 'user', msg: 'New user verified: +216 2X XXX XXX', time: '14s ago', color: '#DE7E51', icon: '👤' },
  { type: 'trip', msg: 'Trip posted: Sfax → Tunis, 3 seats', time: '31s ago', color: '#F2D8A7', icon: '🚗' },
  { type: 'alert', msg: 'AI Fraud Alert: Unusual booking pattern', time: '1m ago', color: '#ef4444', icon: '🚨' },
  { type: 'booking', msg: 'Booking confirmed: Hammamet → Tunis', time: '2m ago', color: '#22c55e', icon: '✅' },
  { type: 'payment', msg: 'Payment received: 18.5 TND', time: '3m ago', color: '#22c55e', icon: '💳' },
  { type: 'verify', msg: 'CIN verification approved', time: '5m ago', color: '#DE7E51', icon: '🔐' },
  { type: 'alert', msg: 'Safety check: Route flagged for review', time: '7m ago', color: '#f59e0b', icon: '🛡️' },
]

const AI_INSIGHTS = [
  { label: 'Demand Prediction', value: 'Surge at 17:00', icon: '🔮', trend: '+12%', color: '#F2D8A7' },
  { label: 'Trending Route', value: 'Tunis → Sousse', icon: '🚀', trend: 'High', color: '#DE7E51' },
  { label: 'Women-Only Growth', value: '38% of trips', icon: '🌸', trend: '+7%', color: '#EAA57D' },
  { label: 'AI Fraud Detection', value: '0 Threats', icon: '🛡️', trend: 'Secure', color: '#22c55e' },
]

const NAV_ITEMS = [
  { icon: '⚡', label: 'Dashboard', id: 'dashboard' },
  { icon: '👥', label: 'Users', id: 'users' },
  { icon: '🚗', label: 'Drivers', id: 'drivers' },
  { icon: '🗺️', label: 'Route Intel', id: 'routes' },
  { icon: '💳', label: 'Payments', id: 'payments' },
  { icon: '🔐', label: 'Verification', id: 'verify' },
  { icon: '🧠', label: 'AI Insights', id: 'ai' },
  { icon: '🛡️', label: 'Safety', id: 'safety' },
  { icon: '⚙️', label: 'Settings', id: 'settings' },
]

// --- Global Styles Injection ---
// Template Colors: Background #18191C, Primary Gold #F2D8A7, Brand Red #DE7E51
const cssString = `
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;800;900&family=Inter:wght@300;400;500;600;700&display=swap');

body {
  background-color: #18191C;
  margin: 0;
  color: #F7F8F8;
}

* {
  box-sizing: border-box;
}

@keyframes admin-pulse-glow {
  0%, 100% { opacity: 0.8; filter: drop-shadow(0 0 10px currentColor); transform: scale(1); }
  50% { opacity: 1; filter: drop-shadow(0 0 25px currentColor); transform: scale(1.05); }
}

@keyframes particle-drift {
  0% { transform: translateY(0) translateX(0) scale(1); opacity: 0.2; }
  50% { opacity: 0.8; transform: translateY(-40px) translateX(20px) scale(1.5); }
  100% { transform: translateY(-80px) translateX(-20px) scale(1); opacity: 0; }
}

@keyframes holographic-flicker {
  0%, 19%, 21%, 23%, 25%, 54%, 56%, 100% { opacity: 1; }
  20%, 24%, 55% { opacity: 0.4; }
}

.admin-glass-panel {
  background: linear-gradient(135deg, rgba(34, 36, 41, 0.7), rgba(15, 12, 10, 0.9));
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(212, 165, 116, 0.15);
  border-top: 1px solid rgba(212, 165, 116, 0.3);
  border-left: 1px solid rgba(212, 165, 116, 0.3);
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.5), inset 0 0 32px rgba(212, 165, 116, 0.05);
  border-radius: 24px;
  position: relative;
  overflow: hidden;
}

.admin-holo-text {
  font-family: 'Orbitron', sans-serif;
  text-transform: uppercase;
  letter-spacing: 0.15em;
}

.admin-gradient-text {
  background: linear-gradient(135deg, #F7F8F8 0%, #F2D8A7 50%, #DE7E51 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.admin-neon-button {
  background: rgba(212, 165, 116, 0.05);
  border: 1px solid rgba(212, 165, 116, 0.3);
  color: #F2D8A7;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}
.admin-neon-button:hover {
  background: rgba(212, 165, 116, 0.15);
  box-shadow: 0 0 20px rgba(212, 165, 116, 0.4), inset 0 0 10px rgba(212, 165, 116, 0.2);
  transform: translateY(-2px);
}

.admin-holo-card {
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  transform-style: preserve-3d;
  perspective: 1000px;
}
.admin-holo-card:hover {
  transform: translateY(-5px) scale(1.02);
  border-color: rgba(212, 165, 116, 0.4) !important;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6), 0 0 30px rgba(212, 165, 116, 0.15) !important;
}

.admin-holo-card::after {
  content: '';
  position: absolute;
  top: -50%; left: -50%; width: 200%; height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 60%);
  opacity: 0;
  transform: scale(0.5);
  transition: all 0.6s;
  pointer-events: none;
}
.admin-holo-card:hover::after {
  opacity: 1;
  transform: scale(1) translate(10%, 10%);
}

.admin-mobile-hide {
  display: flex;
}
@media (max-width: 1024px) {
  .admin-grid-layout { grid-template-columns: 1fr !important; }
  .admin-sidebar { display: none !important; }
  .admin-main-content { margin-left: 0 !important; }
  .admin-mobile-hide { display: none !important; }
  .admin-hero-title { font-size: 36px !important; }
}
`;

const GlobalStyles = () => (
  <style dangerouslySetInnerHTML={{ __html: cssString }} />
)

// --- Components ---

function AdvancedParticleField() {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
      {Array.from({ length: 50 }).map((_, i) => {
        const size = Math.random() * 4 + 1;
        return (
          <div key={i} style={{
            position: 'absolute',
            width: size, height: size,
            borderRadius: '50%',
            background: i % 3 === 0 ? '#F2D8A7' : i % 3 === 1 ? '#DE7E51' : '#F7F8F8',
            left: (Math.random() * 100) + '%',
            bottom: -(Math.random() * 20) + '%',
            opacity: 0,
            animation: 'particle-drift ' + (5 + Math.random() * 10) + 's linear ' + (Math.random() * 5) + 's infinite',
            filter: 'blur(0.5px)',
            boxShadow: '0 0 ' + (size * 2) + 'px currentColor',
          }} />
        )
      })}
    </div>
  )
}

function LiveTunisiaMap({ stats }: { stats: Stats | null }) {
  const [particles, setParticles] = useState<{ x: number; y: number; tx: number; ty: number; id: number }[]>([])
  const idRef = useRef(0)

  useEffect(() => {
    const interval = setInterval(() => {
      const routeIdx = Math.floor(Math.random() * ROUTES.length)
      const route = ROUTES[routeIdx]
      const from = CITIES[route.from]
      const to = CITIES[route.to]
      setParticles(p => [...p.slice(-12), {
        x: from.x, y: from.y, tx: to.x, ty: to.y,
        id: idRef.current++,
      }])
    }, 1500)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="admin-glass-panel" style={{ padding: 0, position: 'relative', height: '100%', minHeight: 450, display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 24px 0', display: 'flex', alignItems: 'center', gap: 12, position: 'relative', zIndex: 2 }}>
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#F2D8A7', boxShadow: '0 0 15px #F2D8A7', animation: 'admin-pulse-glow 2s infinite' }} />
        <span className="admin-holo-text" style={{ fontSize: 14, color: '#F2D8A7', fontWeight: 800 }}>Live Neural Network</span>
        <span style={{ marginLeft: 'auto', fontSize: 12, color: 'rgba(249,247,243,0.5)', fontFamily: 'monospace' }}>
          {(stats?.total_trips ?? 0)} ACTIVE NODES
        </span>
      </div>
      
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        {/* Isometric map container */}
        <div style={{
          position: 'absolute', inset: -50,
          transform: 'rotateX(60deg) rotateZ(-45deg) scale(1.2)',
          transformStyle: 'preserve-3d',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          
          {/* Map Grid */}
          <div style={{
            position: 'absolute', width: '200%', height: '200%',
            backgroundSize: '40px 40px',
            backgroundImage: 'linear-gradient(rgba(212, 165, 116, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(212, 165, 116, 0.1) 1px, transparent 1px)',
            opacity: 0.3, transform: 'translateZ(-10px)',
          }} />

          <svg viewBox="0 0 100 100" style={{ width: '80%', height: '80%', overflow: 'visible', filter: 'drop-shadow(0 20px 30px rgba(212,165,116,0.2))' }}>
            <defs>
              <filter id="neonGlow">
                <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
              <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F2D8A7" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#DE7E51" stopOpacity="0.8" />
              </linearGradient>
            </defs>

            {/* Abstract Tunisia Base */}
            <path d="M40,10 L60,5 L70,15 L75,30 L65,45 L70,60 L60,80 L50,90 L40,85 L35,65 L30,45 L25,30 Z"
              fill="rgba(37, 31, 25, 0.8)" stroke="rgba(212, 165, 116, 0.3)" strokeWidth="0.5"
              style={{ filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.8))' }}
            />

            {/* Glowing Routes */}
            {ROUTES.map((route, i) => {
              const from = CITIES[route.from]
              const to = CITIES[route.to]
              return (
                <line key={i}
                  x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                  stroke="url(#routeGradient)" strokeWidth="0.6"
                  strokeDasharray="2 3" opacity="0.6"
                >
                  <animate attributeName="stroke-dashoffset" from="20" to="0" dur="2s" repeatCount="indefinite" />
                </line>
              )
            })}

            {/* Particle Traffic */}
            {particles.map(p => (
              <circle key={p.id} r="1.5" fill="#F7F8F8" filter="url(#neonGlow)">
                <animateMotion dur="2s" fill="freeze" path={'M' + p.x + ',' + p.y + ' L' + p.tx + ',' + p.ty} />
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.9;1" dur="2s" fill="freeze" />
              </circle>
            ))}

            {/* City Nodes */}
            {CITIES.map((city, i) => (
              <g key={i}>
                <circle cx={city.x} cy={city.y} r="6" fill="none" stroke="#F2D8A7" strokeWidth="0.2" opacity="0.5">
                  <animate attributeName="r" values="3;10" dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.8;0" dur="2s" repeatCount="indefinite" />
                </circle>
                <circle cx={city.x} cy={city.y} r="2.5" fill="#F2D8A7" filter="url(#neonGlow)" />
                <circle cx={city.x} cy={city.y} r="1" fill="#F7F8F8" />
                
                {/* City Labels - Counter-rotated to face camera */}
                <g transform={'translate(' + city.x + ', ' + city.y + ') rotate(45) rotateX(-60)'}>
                  <text x="8" y="0" fontSize="4" fill="#F7F8F8" fontFamily="Orbitron" fontWeight="600" letterSpacing="1">{city.name}</text>
                  <text x="8" y="6" fontSize="3" fill="#F2D8A7" fontFamily="monospace">{city.active} Nodes</text>
                </g>
              </g>
            ))}
          </svg>
        </div>
        
        {/* Scanline overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, transparent 50%, rgba(212, 165, 116, 0.05) 51%, transparent 51%)',
          backgroundSize: '100% 4px', pointerEvents: 'none', opacity: 0.4
        }} />
      </div>
    </div>
  )
}

function StatCard({ label, value, icon, color, sub }: { label: string; value: string | number; icon: string; color: string; sub?: string }) {
  return (
    <div className="admin-glass-panel admin-holo-card" style={{ padding: '28px 24px', border: '1px solid ' + color + '30', display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Corner glow */}
      <div style={{
        position: 'absolute', top: -40, right: -40, width: 100, height: 100,
        borderRadius: '50%', background: color, filter: 'blur(30px)', opacity: 0.15,
      }} />
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ fontSize: 32, filter: 'drop-shadow(0 0 10px ' + color + ')' }}>{icon}</div>
        {sub && <div style={{ fontSize: 11, padding: '4px 8px', borderRadius: 6, background: color + '15', border: '1px solid ' + color + '40', color: color, fontFamily: 'monospace', fontWeight: 700 }}>{sub}</div>}
      </div>
      
      <div>
        <div style={{ fontSize: 40, fontFamily: 'Orbitron', fontWeight: 800, color: '#F7F8F8', textShadow: '0 0 20px ' + color + '80', lineHeight: 1 }}>{value}</div>
        <div className="admin-holo-text" style={{ fontSize: 11, color: 'rgba(249,247,243,0.5)', marginTop: 8 }}>{label}</div>
      </div>
    </div>
  )
}

function VerificationCenter() {
  const items = [
    { name: 'Ahmed B.', type: 'CIN Card', score: '98%', status: 'AI APPROVED' },
    { name: 'Salma T.', type: 'License', score: '94%', status: 'AI APPROVED' },
    { name: 'Walid K.', type: 'Carte Grise', score: '42%', status: 'FLAGGED' },
  ]

  return (
    <div className="admin-glass-panel" style={{ padding: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <span style={{ fontSize: 20, filter: 'drop-shadow(0 0 8px #DE7E51)' }}>🔐</span>
        <span className="admin-holo-text" style={{ fontSize: 13, color: '#DE7E51', fontWeight: 800 }}>Verification Intelligence</span>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {items.map((item, i) => {
          const isFlagged = item.status === 'FLAGGED'
          const color = isFlagged ? '#ef4444' : '#F2D8A7'
          return (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 16, padding: '16px',
              background: color + '05', borderRadius: 16,
              border: '1px solid ' + color + '20',
              boxShadow: 'inset 0 0 20px ' + color + '05'
            }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: color + '15', border: '1px solid ' + color + '40',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: color, fontFamily: 'Orbitron', fontWeight: 800, fontSize: 16,
                boxShadow: '0 0 15px ' + color + '30'
              }}>
                {item.name[0]}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#F7F8F8' }}>{item.name}</div>
                <div style={{ fontSize: 12, color: 'rgba(249,247,243,0.5)', fontFamily: 'monospace', marginTop: 4 }}>{item.type}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 16, fontFamily: 'Orbitron', fontWeight: 800, color: color }}>{item.score}</div>
                <div style={{ fontSize: 9, color: color, fontFamily: 'monospace', marginTop: 4, padding: '2px 6px', background: color + '15', borderRadius: 4 }}>{item.status}</div>
              </div>
              
              <div style={{ display: 'flex', gap: 8, marginLeft: 10 }}>
                <button className="admin-neon-button" style={{ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, borderColor: 'rgba(34,197,94,0.4)', color: '#22c55e' }}>✓</button>
                <button className="admin-neon-button" style={{ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, borderColor: 'rgba(239,68,68,0.4)', color: '#ef4444' }}>✕</button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function AIInsights() {
  return (
    <div className="admin-glass-panel" style={{ padding: 24, borderTopColor: 'rgba(222,126,81,0.4)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <span style={{ fontSize: 20, filter: 'drop-shadow(0 0 8px #DE7E51)', animation: 'holographic-flicker 4s infinite' }}>🧠</span>
        <span className="admin-holo-text" style={{ fontSize: 13, color: '#DE7E51', fontWeight: 800 }}>AI Neural Insights</span>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
        {AI_INSIGHTS.map((insight, i) => (
          <div key={i} className="admin-holo-card" style={{
            padding: 20, borderRadius: 16,
            background: 'linear-gradient(135deg, ' + insight.color + '10, transparent)',
            border: '1px solid ' + insight.color + '30',
          }}>
            <div style={{ fontSize: 24, marginBottom: 12 }}>{insight.icon}</div>
            <div style={{ fontSize: 10, color: 'rgba(249,247,243,0.4)', fontFamily: 'Orbitron', letterSpacing: '0.1em', marginBottom: 6 }}>{insight.label}</div>
            <div style={{ fontSize: 16, color: '#F7F8F8', fontWeight: 700, fontFamily: 'monospace' }}>{insight.value}</div>
            <div style={{ fontSize: 11, color: insight.color, marginTop: 8, fontWeight: 600 }}>{insight.trend}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ActivityFeed() {
  const [items, setItems] = useState(ACTIVITY_FEED)
  
  useEffect(() => {
    const interval = setInterval(() => {
      const newItem = ACTIVITY_FEED[Math.floor(Math.random() * ACTIVITY_FEED.length)]
      setItems(prev => [{ ...newItem, time: 'Live' }, ...prev.slice(0, 6)])
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="admin-glass-panel" style={{ padding: 24, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 15px #22c55e', animation: 'admin-pulse-glow 1.5s infinite' }} />
        <span className="admin-holo-text" style={{ fontSize: 13, color: '#22c55e', fontWeight: 800 }}>Live Data Stream</span>
      </div>
      
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, overflow: 'hidden' }}>
        {items.map((item, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: 16,
            padding: '12px 16px', borderRadius: 12,
            background: i === 0 ? item.color + '10' : 'transparent',
            borderLeft: '2px solid ' + item.color,
            opacity: Math.max(0.2, 1 - i * 0.15),
            transform: 'translateX(' + (i === 0 ? 0 : 0) + 'px)',
            transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: i === 0 ? 'inset 20px 0 30px -20px ' + item.color + '40' : 'none'
          }}>
            <div style={{ fontSize: 18, filter: 'drop-shadow(0 0 8px ' + item.color + ')' }}>{item.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, color: '#F7F8F8', fontWeight: 600 }}>{item.msg}</div>
            </div>
            <div style={{ fontSize: 10, color: item.color, fontFamily: 'monospace', fontWeight: 700 }}>{item.time}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

// --- Main Page ---

export default function AdminPage() {
  const router = useRouter()
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeNav, setActiveNav] = useState('dashboard')

  useEffect(() => {
    const user = decodeUser()
    if (!user || user.role !== 'admin') { router.replace('/'); return }
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const res = await api.get('/api/admin/stats')
      setStats(res.data)
    } catch {
      setStats({ total_users: 0, total_trips: 0, total_bookings: 0, confirmed_bookings: 0, pending_bookings: 0, total_revenue: 0, recent_bookings: [], recent_users: [] })
    }
    setLoading(false)
  }

  const user = decodeUser()

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#18191C' }}>
      <GlobalStyles />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
        <div style={{ width: 80, height: 80, border: '2px solid rgba(212,165,116,0.1)', borderTopColor: '#F2D8A7', borderRadius: '50%', animation: 'spin 1s linear infinite', boxShadow: '0 0 30px rgba(212,165,116,0.2)' }} />
        <div className="admin-holo-text" style={{ color: '#F2D8A7', fontSize: 14 }}>Initializing Neural Core...</div>
      </div>
      <style dangerouslySetInnerHTML={{ __html: '@keyframes spin { to { transform: rotate(360deg); } }' }} />
    </div>
  )

  const statCards = [
    { label: 'Network Users', value: stats?.total_users ?? 0, icon: '👥', color: '#F2D8A7', sub: 'GROWTH +5%' },
    { label: 'Active Trips', value: stats?.total_trips ?? 0, icon: '🚗', color: '#DE7E51', sub: 'LIVE' },
    { label: 'Total Revenue', value: (stats?.total_revenue ?? 0).toFixed(2), icon: '💎', color: '#F2D8A7', sub: 'TND' },
    { label: 'Pending Books', value: stats?.pending_bookings ?? 0, icon: '⏳', color: '#EAA57D', sub: 'ACTION REQ' },
  ]

  return (
    <div style={{ minHeight: '100vh', fontFamily: "'Inter', sans-serif", display: 'flex', overflowX: 'hidden' }}>
      <GlobalStyles />
      
      {/* Cinematic Ambient Background */}
      <div style={{ position: 'fixed', inset: 0, background: 'radial-gradient(circle at 50% 0%, rgba(212,165,116,0.05) 0%, transparent 50%), radial-gradient(circle at 100% 100%, rgba(222,126,81,0.05) 0%, transparent 50%)', pointerEvents: 'none', zIndex: 0 }} />

      {/* --- Holographic Floating Sidebar --- */}
      {/* Adjusted top offset so it doesn't overlap global navbar */}
      <div className="admin-sidebar" style={{
        position: 'fixed', left: 24, top: 100, bottom: 24, width: 260,
        zIndex: 100, display: 'flex', flexDirection: 'column', gap: 8,
      }}>
        <div className="admin-glass-panel" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
          <div style={{ width: 44, height: 44, borderRadius: 14, background: 'linear-gradient(135deg, #F2D8A7, #DE7E51)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, boxShadow: '0 0 20px rgba(212,165,116,0.4)' }}>⚡</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 900, color: '#F7F8F8', letterSpacing: '-0.02em' }}>Fi Thnitek</div>
            <div className="admin-holo-text" style={{ fontSize: 9, color: '#F2D8A7', marginTop: 4 }}>OS v2.0 AI Core</div>
          </div>
        </div>

        <div className="admin-glass-panel" style={{ flex: 1, padding: '16px 12px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveNav(item.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '12px 16px', borderRadius: 14, border: 'none', cursor: 'pointer',
                background: activeNav === item.id ? 'linear-gradient(90deg, rgba(212,165,116,0.15), transparent)' : 'transparent',
                borderLeft: activeNav === item.id ? '3px solid #F2D8A7' : '3px solid transparent',
                color: activeNav === item.id ? '#F7F8F8' : 'rgba(249,247,243,0.5)',
                transition: 'all 0.3s',
                textAlign: 'left'
              }}
              onMouseOver={e => { if (activeNav !== item.id) { e.currentTarget.style.background = 'rgba(249,247,243,0.05)'; e.currentTarget.style.color = '#F7F8F8' } }}
              onMouseOut={e => { if (activeNav !== item.id) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(249,247,243,0.5)' } }}
            >
              <span style={{ fontSize: 20, filter: activeNav === item.id ? 'drop-shadow(0 0 8px #F2D8A7)' : 'none' }}>{item.icon}</span>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* --- Main Content Area --- */}
      {/* padding top 0 to not add extra spacing below global navbar */}
      <div className="admin-main-content" style={{ flex: 1, marginLeft: 308, padding: '0px 32px 40px', position: 'relative', zIndex: 1, overflowY: 'auto', height: '100vh' }}>
        {activeNav === 'dashboard' && (
          <>
            {/* --- Hero Command Center --- */}
            <div className="admin-glass-panel" style={{ padding: '60px 48px', marginBottom: 32, position: 'relative', marginTop: 24 }}>
              <AdvancedParticleField />
              <div style={{ position: 'relative', zIndex: 1, maxWidth: 600 }}>
                <div className="admin-holo-text" style={{ fontSize: 14, color: '#F2D8A7', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ height: 1, flex: '0 0 40px', background: 'linear-gradient(90deg, #F2D8A7, transparent)' }} />
                  FI THNITEK INTELLIGENCE SYSTEM ONLINE
                </div>
                <h1 className="admin-hero-title" style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.1, marginBottom: 24, letterSpacing: '-0.03em' }}>
                  Welcome to the <br/>
                  <span className="admin-gradient-text">Future of Mobility</span>
                </h1>
                <p style={{ fontSize: 16, color: 'rgba(249,247,243,0.5)', lineHeight: 1.6, marginBottom: 32 }}>
                  Total oversight of the Tunisian smart transportation network. Artificial Intelligence is monitoring routes, securing verifications, and optimizing trips in real-time.
                </p>
                <div style={{ display: 'flex', gap: 16 }}>
                  <button className="admin-neon-button" style={{ padding: '14px 32px', borderRadius: 12, fontSize: 14, fontWeight: 700, letterSpacing: '0.05em', background: 'rgba(212,165,116,0.1)' }}>GENERATE AI REPORT</button>
                  <button className="admin-neon-button" style={{ padding: '14px 32px', borderRadius: 12, fontSize: 14, fontWeight: 700, letterSpacing: '0.05em', color: '#F7F8F8', borderColor: 'rgba(249,247,243,0.2)' }}>SYSTEM LOGS</button>
                </div>
              </div>
              
              {/* Decorative futuristic elements */}
              <div style={{ position: 'absolute', right: 40, top: '50%', transform: 'translateY(-50%)', opacity: 0.1, pointerEvents: 'none', display: 'flex', gap: 40 }} className="admin-mobile-hide">
                <div style={{ width: 300, height: 300, borderRadius: '50%', border: '1px dashed #F2D8A7', animation: 'spin 40s linear infinite' }} />
                <div style={{ position: 'absolute', inset: 40, borderRadius: '50%', border: '2px solid #DE7E51', animation: 'spin 20s linear infinite reverse' }} />
              </div>
            </div>

            {/* --- Stats Grid --- */}
            <div className="admin-grid-layout" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24, marginBottom: 32 }}>
              {statCards.map((card, i) => <StatCard key={i} {...card} />)}
            </div>

            {/* --- Map & Feed --- */}
            <div className="admin-grid-layout" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 24, marginBottom: 32 }}>
              <LiveTunisiaMap stats={stats} />
              <ActivityFeed />
            </div>

            {/* --- Intelligence & Verification --- */}
            <div className="admin-grid-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              <AIInsights />
              <VerificationCenter />
            </div>
          </>
        )}
        
        {activeNav === 'users' && <UsersPanel />}
        {activeNav === 'drivers' && <DriversPanel />}
        {activeNav === 'routes' && <RouteIntelPanel />}
        {activeNav === 'payments' && <PaymentsPanel />}
        {activeNav === 'verify' && <VerificationPanel />}
        {activeNav === 'ai' && <AIInsightsPanel />}
        {activeNav === 'safety' && <SafetyPanel />}
        {activeNav === 'settings' && <SettingsPanel />}

      </div>
    </div>
  )
}
