'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { decodeUser, isAuthenticated, type CurrentUser } from '../../lib/auth'
import api from '../../lib/api'

// --- Types ---
interface Booking {
  id: string
  from_city: string
  to_city: string
  departure_time: string
  status: string
  price: number
  driver_name: string
  seats_booked: number
}

// --- Global Styles ---
const cssString = `
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;800;900&family=Inter:wght@300;400;500;600;700&display=swap');

.prof-bg {
  background-color: #18191C;
  color: #F7F8F8;
  min-height: 100vh;
  font-family: 'Inter', sans-serif;
  overflow-x: hidden;
}

.prof-glass {
  background: linear-gradient(135deg, rgba(34, 36, 41, 0.7), rgba(15, 12, 10, 0.9));
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(212, 165, 116, 0.15);
  border-top: 1px solid rgba(212, 165, 116, 0.3);
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5), inset 0 0 20px rgba(212, 165, 116, 0.05);
  border-radius: 28px;
  position: relative;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.prof-glass-hover:hover {
  transform: translateY(-4px) scale(1.01);
  border-color: rgba(212, 165, 116, 0.4);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6), 0 0 30px rgba(212, 165, 116, 0.15);
}

.prof-holo-text {
  font-family: 'Orbitron', sans-serif;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.prof-gradient-text {
  background: linear-gradient(135deg, #F7F8F8 0%, #F2D8A7 50%, #DE7E51 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.prof-neon-btn {
  background: rgba(212, 165, 116, 0.08);
  border: 1px solid rgba(212, 165, 116, 0.3);
  color: #F2D8A7;
  padding: 12px 24px;
  border-radius: 16px;
  font-weight: 700;
  transition: all 0.3s ease;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 10px;
}
.prof-neon-btn:hover {
  background: rgba(212, 165, 116, 0.2);
  box-shadow: 0 0 20px rgba(212, 165, 116, 0.4);
  transform: translateY(-2px);
}
.prof-neon-btn-primary {
  background: linear-gradient(135deg, #DE7E51, #EAA57D);
  color: #fff;
  border: none;
}
.prof-neon-btn-primary:hover {
  box-shadow: 0 10px 30px rgba(222, 126, 81, 0.5);
}

@keyframes halo-spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@keyframes pulse-glow {
  0%, 100% { opacity: 0.8; filter: drop-shadow(0 0 10px currentColor); }
  50% { opacity: 1; filter: drop-shadow(0 0 20px currentColor); }
}

@keyframes route-glow {
  0% { stroke-dashoffset: 200; }
  100% { stroke-dashoffset: 0; }
}

.prof-ambient-bg {
  position: fixed; inset: 0; pointer-events: none; z-index: 0;
  background: radial-gradient(circle at 80% 20%, rgba(222,126,81,0.08) 0%, transparent 40%),
              radial-gradient(circle at 20% 80%, rgba(212,165,116,0.06) 0%, transparent 50%);
}

.prof-grid {
  display: grid;
  gap: 24px;
  position: relative;
  z-index: 1;
}

@media (min-width: 1024px) {
  .prof-grid-cols-2 { grid-template-columns: 1fr 1fr; }
  .prof-grid-cols-3 { grid-template-columns: repeat(3, 1fr); }
  .prof-layout { display: grid; grid-template-columns: 320px 1fr; gap: 32px; align-items: start; }
}
@media (max-width: 1023px) {
  .prof-layout { display: flex; flexDirection: column; gap: 24px; }
}
`;

const GlobalStyles = () => <style dangerouslySetInnerHTML={{ __html: cssString }} />

// --- Components ---

function ProfileHeader({ user, stats }: { user: CurrentUser, stats: any }) {
  const router = useRouter()
  const initials = user.full_name?.split(' ').slice(0,2).map(n=>n[0]).join('').toUpperCase() || '?'
  
  return (
    <div className="prof-glass" style={{ padding: '40px', position: 'relative', overflow: 'hidden' }}>
      {/* Cinematic Lighting */}
      <div style={{ position: 'absolute', top: -100, right: -50, width: 300, height: 300, background: '#DE7E51', filter: 'blur(100px)', opacity: 0.15 }} />
      <div style={{ position: 'absolute', bottom: -50, left: -50, width: 200, height: 200, background: '#F2D8A7', filter: 'blur(80px)', opacity: 0.1 }} />

      <div style={{ display: 'flex', gap: 32, alignItems: 'center', flexWrap: 'wrap', position: 'relative', zIndex: 1 }}>
        
        {/* Holographic Avatar */}
        <div style={{ position: 'relative', width: 120, height: 120 }}>
          <div style={{ position: 'absolute', inset: -8, borderRadius: '50%', border: '2px dashed rgba(212,165,116,0.4)', animation: 'halo-spin 20s linear infinite' }} />
          <div style={{ position: 'absolute', inset: -2, borderRadius: '50%', border: '2px solid rgba(222,126,81,0.8)', animation: 'halo-spin 10s linear infinite reverse' }} />
          <div style={{
            width: '100%', height: '100%', borderRadius: '50%', background: '#222429',
            overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 30px rgba(222,126,81,0.4)', position: 'relative', zIndex: 2
          }}>
            {user.avatar_url ? (
              <img src={user.avatar_url} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span style={{ fontSize: 40, fontWeight: 900, color: '#F2D8A7' }}>{initials}</span>
            )}
          </div>
          {/* Verified Badge */}
          {user.phone_verified && (
            <div style={{
              position: 'absolute', bottom: -4, right: -4, width: 32, height: 32,
              background: '#22c55e', borderRadius: '50%', border: '3px solid #18191C',
              display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3,
              boxShadow: '0 0 15px #22c55e', color: '#18191C', fontSize: 16, fontWeight: 900
            }}>✓</div>
          )}
        </div>

        {/* Info */}
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <h1 style={{ fontSize: 36, fontWeight: 900, letterSpacing: '-0.02em', margin: 0 }}>{user.full_name}</h1>
            <span className="prof-holo-text" style={{ fontSize: 11, padding: '4px 10px', background: 'rgba(212,165,116,0.1)', color: '#F2D8A7', borderRadius: 8, border: '1px solid rgba(212,165,116,0.3)' }}>PASSENGER</span>
          </div>
          <p style={{ color: 'rgba(249,247,243,0.5)', fontSize: 15, marginBottom: 16 }}>{user.email} • {user.phone_number}</p>
          
          <div style={{ display: 'flex', gap: 24 }}>
            <div>
              <div className="prof-holo-text" style={{ fontSize: 10, color: 'rgba(249,247,243,0.4)' }}>TRUST SCORE</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#22c55e', filter: 'drop-shadow(0 0 5px #22c55e)' }}>98% A+</div>
            </div>
            <div>
              <div className="prof-holo-text" style={{ fontSize: 10, color: 'rgba(249,247,243,0.4)' }}>TOTAL RIDES</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#F2D8A7' }}>{stats.total}</div>
            </div>
            <div>
              <div className="prof-holo-text" style={{ fontSize: 10, color: 'rgba(249,247,243,0.4)' }}>MEMBER SINCE</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#F7F8F8' }}>2026</div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <button className="prof-neon-btn prof-neon-btn-primary" onClick={() => router.push('/profile/edit')}>✏️ Edit Identity</button>
          <button className="prof-neon-btn" onClick={() => router.push('/post-trip')}>🚗 Become a Driver</button>
        </div>

      </div>
    </div>
  )
}

function SmartTrustCard({ user }: { user: CurrentUser }) {
  const router = useRouter()
  const items = [
    { label: 'Phone', verified: user.phone_verified, required: true },
    { label: 'Email', verified: !!user.email, required: true },
    { label: 'CIN Card', verified: false, required: false },
    { label: 'License', verified: false, required: false },
  ]
  const score = Math.round((items.filter(i=>i.verified).length / items.length) * 100)

  return (
    <div className="prof-glass prof-glass-hover" style={{ padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: 24, height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 20 }}>🔐</span>
          <h2 className="prof-holo-text" style={{ fontSize: 14, color: '#F2D8A7', margin: 0 }}>Smart Trust ID</h2>
        </div>
        <div style={{ background: 'rgba(212,165,116,0.1)', padding: '4px 8px', borderRadius: 6, fontSize: 12, color: '#F2D8A7', fontWeight: 800 }}>Level 2</div>
      </div>

      <div style={{ position: 'relative', height: 8, background: 'rgba(255,255,255,0.05)', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: score + '%', background: 'linear-gradient(90deg, #DE7E51, #F2D8A7)', boxShadow: '0 0 10px #F2D8A7' }} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {items.map(item => (
          <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)' }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: item.verified ? '#F7F8F8' : 'rgba(249,247,243,0.4)' }}>{item.label}</span>
            {item.verified ? (
              <span style={{ color: '#22c55e', fontSize: 14, fontWeight: 800, filter: 'drop-shadow(0 0 4px #22c55e)' }}>✓ VERIFIED</span>
            ) : (
              <button onClick={() => router.push('/auth/verify')} style={{ background: 'rgba(222,126,81,0.1)', border: '1px solid rgba(222,126,81,0.3)', color: '#DE7E51', padding: '4px 10px', borderRadius: 6, fontSize: 10, cursor: 'pointer', fontFamily: 'Orbitron', fontWeight: 800 }}>VERIFY NOW</button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function StatCard({ label, value, unit, icon, color }: any) {
  return (
    <div className="prof-glass prof-glass-hover" style={{ padding: 24, borderTopColor: color + '50' }}>
      <div style={{ fontSize: 24, marginBottom: 12, filter: 'drop-shadow(0 0 10px ' + color + ')' }}>{icon}</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
        <div style={{ fontSize: 32, fontWeight: 900, fontFamily: 'Orbitron', color: '#F7F8F8', textShadow: '0 0 15px ' + color + '50' }}>{value}</div>
        <div style={{ fontSize: 12, color: color, fontWeight: 700 }}>{unit}</div>
      </div>
      <div className="prof-holo-text" style={{ fontSize: 10, color: 'rgba(249,247,243,0.4)', marginTop: 8 }}>{label}</div>
    </div>
  )
}

function AIInsights() {
  return (
    <div className="prof-glass" style={{ padding: 24, background: 'linear-gradient(135deg, rgba(222,126,81,0.1), rgba(34,36,41,0.8))' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <div style={{ width: 8, height: 8, background: '#DE7E51', borderRadius: '50%', animation: 'pulse-glow 2s infinite' }} />
        <h2 className="prof-holo-text" style={{ fontSize: 12, color: '#DE7E51', margin: 0 }}>AI Profile Intelligence</h2>
      </div>
      <div style={{ fontSize: 15, lineHeight: 1.6, color: '#F7F8F8', fontWeight: 500 }}>
        "You are among the <span style={{ color: '#F2D8A7', fontWeight: 800 }}>Top 12%</span> safest passengers in your region. Your reliable travel patterns have reduced your estimated carbon footprint by <span style={{ color: '#22c55e', fontWeight: 800 }}>45kg CO2</span> this month."
      </div>
    </div>
  )
}

function RideTimeline({ bookings }: { bookings: Booking[] }) {
  const router = useRouter()
  if (bookings.length === 0) {
    return (
      <div className="prof-glass" style={{ padding: 40, textAlign: 'center' }}>
        <div style={{ fontSize: 40, opacity: 0.5, marginBottom: 16 }}>🗺️</div>
        <div style={{ fontSize: 16, fontWeight: 600, color: '#F7F8F8' }}>No trips yet</div>
        <p style={{ color: 'rgba(249,247,243,0.5)', fontSize: 14, marginTop: 8 }}>Your travel timeline will appear here.</p>
      </div>
    )
  }

  return (
    <div className="prof-glass" style={{ padding: 32 }}>
      <h2 className="prof-holo-text" style={{ fontSize: 16, color: '#F2D8A7', marginBottom: 24 }}>Live Travel Timeline</h2>
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 24 }}>
        
        {/* Glow Line */}
        <div style={{ position: 'absolute', left: 15, top: 20, bottom: 20, width: 2, background: 'rgba(255,255,255,0.05)' }}>
          <div style={{ position: 'absolute', top: 0, width: '100%', height: '50%', background: 'linear-gradient(to bottom, transparent, #F2D8A7, transparent)', animation: 'route-glow 3s linear infinite' }} />
        </div>

        {bookings.slice(0,4).map((b, i) => {
          const isPending = b.status === 'pending'
          const color = b.status === 'completed' ? '#F2D8A7' : isPending ? '#F59E0B' : '#22c55e'
          return (
            <div key={b.id} style={{ display: 'flex', gap: 20, alignItems: 'center', position: 'relative', zIndex: 1 }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%', background: '#222429', border: '2px solid ' + color,
                display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 10px ' + color + '40', flexShrink: 0
              }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
              </div>
              <div style={{ flex: 1, background: 'rgba(255,255,255,0.02)', padding: '16px 20px', borderRadius: 16, border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: '#F7F8F8' }}>{b.from_city} <span style={{ color: '#DE7E51' }}>→</span> {b.to_city}</div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: '#F2D8A7', fontFamily: 'Orbitron' }}>{b.price} TND</div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'rgba(249,247,243,0.5)' }}>
                  <div>{new Date(b.departure_time).toLocaleDateString()} • Driver: {b.driver_name}</div>
                  <div style={{ color: color, fontWeight: 700, textTransform: 'uppercase' }}>{b.status}</div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      <button className="prof-neon-btn" onClick={() => router.push('/bookings')} style={{ width: '100%', justifyContent: 'center', marginTop: 24, padding: 16 }}>VIEW ALL HISTORY →</button>
    </div>
  )
}


export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ total: 0, distance: 0, saved: 0 })

  useEffect(() => {
    if (!isAuthenticated()) { router.push('/auth/login?redirect=/profile'); return }
    const u = decodeUser()
    setUser(u)

    api.get('/api/bookings/my')
      .then(res => {
        const b: Booking[] = res.data.bookings || []
        setBookings(b)
        setStats({
          total: b.length,
          distance: b.length * 120, // simulated
          saved: b.length * 15, // simulated
        })
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (!user && !loading) return null

  if (loading) return (
    <div className="prof-bg" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 60, height: 60, borderRadius: '50%', border: '3px solid rgba(212,165,116,0.2)', borderTopColor: '#F2D8A7', animation: 'halo-spin 1s linear infinite' }} />
    </div>
  )

  return (
    <div className="prof-bg">
      <GlobalStyles />
      <div className="prof-ambient-bg" />

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '60px 24px 100px' }}>
        
        {/* HERO */}
        <div style={{ marginBottom: 32 }}>
          <ProfileHeader user={user!} stats={stats} />
        </div>

        <div className="prof-layout">
          {/* SIDEBAR */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            <SmartTrustCard user={user!} />
            <AIInsights />
            
            {/* Settings Links */}
            <div className="prof-glass" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { label: 'Security & 2FA', href: '/settings' },
                { label: 'Payment Methods', href: '/settings' },
                { label: 'Notifications', href: '/notifications' },
                { label: 'App Preferences', href: '/settings' },
              ].map(({ label, href }) => (
                <button
                  key={label}
                  onClick={() => router.push(href)}
                  style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: 12, cursor: 'pointer', border: '1px solid transparent', transition: 'all 0.2s', display: 'flex', justifyContent: 'space-between', width: '100%', textAlign: 'left' }}
                  onMouseOver={e => (e.currentTarget.style.borderColor = 'rgba(212,165,116,0.2)')}
                  onMouseOut={e => (e.currentTarget.style.borderColor = 'transparent')}
                >
                  <span style={{ fontSize: 14, fontWeight: 600, color: '#F7F8F8' }}>{label}</span>
                  <span style={{ color: '#F2D8A7' }}>→</span>
                </button>
              ))}
            </div>
          </div>

          {/* MAIN CONTENT */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            
            {/* Stats Grid */}
            <div className="prof-grid prof-grid-cols-3">
              <StatCard label="DISTANCE LOGGED" value={stats.distance} unit="KM" icon="🌍" color="#F2D8A7" />
              <StatCard label="MONEY SAVED" value={stats.saved} unit="TND" icon="💰" color="#22c55e" />
              <StatCard label="PASSENGER RATING" value="4.9" unit="/5" icon="⭐" color="#F59E0B" />
            </div>

            {/* Timeline */}
            <RideTimeline bookings={bookings} />

            {/* Testimonials */}
            <div className="prof-glass" style={{ padding: 32 }}>
              <h2 className="prof-holo-text" style={{ fontSize: 16, color: '#DE7E51', marginBottom: 24 }}>Reputation Intelligence</h2>
              <div className="prof-grid prof-grid-cols-2">
                {[
                  { text: "Great passenger, highly punctual and respectful.", name: "Driver Karim", time: "2 weeks ago" },
                  { text: "Excellent communication, recommended for carpooling.", name: "Driver Sami", time: "1 month ago" },
                ].map((rev, i) => (
                  <div key={i} style={{ background: 'rgba(255,255,255,0.02)', padding: 20, borderRadius: 16, border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ color: '#F59E0B', fontSize: 14, marginBottom: 8 }}>⭐⭐⭐⭐⭐</div>
                    <p style={{ fontSize: 14, color: '#F7F8F8', lineHeight: 1.5, marginBottom: 12 }}>"{rev.text}"</p>
                    <div style={{ fontSize: 12, color: 'rgba(249,247,243,0.5)', display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#F2D8A7', fontWeight: 600 }}>{rev.name}</span>
                      <span>{rev.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
