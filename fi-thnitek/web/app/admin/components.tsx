'use client'

import React from 'react'

// Common header for all panels
const PanelHeader = ({ icon, title, subtitle }: { icon: string, title: string, subtitle?: string }) => (
  <div className="admin-glass-panel" style={{ padding: '32px 40px', marginBottom: 24, marginTop: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
      <div style={{ width: 64, height: 64, borderRadius: 20, background: 'linear-gradient(135deg, rgba(212,165,116,0.1), rgba(222,126,81,0.1))', border: '1px solid rgba(212,165,116,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, boxShadow: '0 0 30px rgba(212,165,116,0.1)' }}>
        {icon}
      </div>
      <div>
        <h2 style={{ fontSize: 32, fontWeight: 900, color: '#F7F8F8', margin: 0, letterSpacing: '-0.02em' }}>{title}</h2>
        {subtitle && <p style={{ color: '#F2D8A7', fontSize: 14, margin: '8px 0 0', fontWeight: 600, fontFamily: 'Orbitron', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{subtitle}</p>}
      </div>
    </div>
    <div style={{ display: 'flex', gap: 12 }}>
      <button className="admin-neon-button" style={{ padding: '12px 24px', borderRadius: 12, fontSize: 13, fontWeight: 700, letterSpacing: '0.05em' }}>EXPORT DATA</button>
    </div>
  </div>
)

export function UsersPanel() {
  const users = [
    { name: 'Ali Debbiche', role: 'admin', phone: '+216 26 475 725', trust: 99, status: 'Active' },
    { name: 'Sarah B.', role: 'user', phone: '+216 55 123 456', trust: 94, status: 'Active' },
    { name: 'Mehdi M.', role: 'driver', phone: '+216 98 765 432', trust: 88, status: 'Flagged' },
  ]
  return (
    <div>
      <PanelHeader icon="👥" title="Network Users" subtitle="Global User Directory" />
      <div className="admin-glass-panel" style={{ padding: 24 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(212,165,116,0.2)', color: '#F2D8A7', fontSize: 12, fontFamily: 'Orbitron', letterSpacing: '0.1em' }}>
              <th style={{ padding: '16px' }}>User Info</th>
              <th style={{ padding: '16px' }}>Role</th>
              <th style={{ padding: '16px' }}>Phone</th>
              <th style={{ padding: '16px' }}>Trust Score</th>
              <th style={{ padding: '16px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u, i) => (
              <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background = 'rgba(212,165,116,0.05)'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                <td style={{ padding: '20px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, #DE7E51, #F2D8A7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>{u.name[0]}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{u.name}</div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>ID: USR-{(1000+i).toString(16).toUpperCase()}</div>
                  </div>
                </td>
                <td style={{ padding: '20px 16px' }}><span style={{ padding: '4px 10px', background: 'rgba(255,255,255,0.05)', borderRadius: 8, fontSize: 12, textTransform: 'uppercase', color: u.role === 'admin' ? '#F2D8A7' : '#F7F8F8' }}>{u.role}</span></td>
                <td style={{ padding: '20px 16px', fontFamily: 'monospace', color: '#8A8E99' }}>{u.phone}</td>
                <td style={{ padding: '20px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ flex: 1, height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ width: `${u.trust}%`, height: '100%', background: u.trust > 90 ? '#22c55e' : '#f59e0b', boxShadow: `0 0 10px ${u.trust > 90 ? '#22c55e' : '#f59e0b'}` }} />
                    </div>
                    <span style={{ fontSize: 13, fontFamily: 'Orbitron', fontWeight: 600, color: u.trust > 90 ? '#22c55e' : '#f59e0b' }}>{u.trust}</span>
                  </div>
                </td>
                <td style={{ padding: '20px 16px', textAlign: 'right' }}>
                  <button className="admin-neon-button" style={{ padding: '8px 16px', borderRadius: 8, fontSize: 12, border: '1px solid rgba(255,255,255,0.1)', color: '#F7F8F8' }}>VIEW</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function DriversPanel() {
  return (
    <div>
      <PanelHeader icon="🚗" title="Driver Fleet Intel" subtitle="Live Fleet Analytics" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
        {[1,2,3,4,5,6].map(i => (
          <div key={i} className="admin-holo-card admin-glass-panel" style={{ padding: 24, cursor: 'pointer' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ width: 50, height: 50, borderRadius: 16, background: 'rgba(222,126,81,0.1)', border: '1px solid rgba(222,126,81,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>🚘</div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: '#22c55e', fontSize: 12, fontWeight: 700, fontFamily: 'Orbitron' }}>ON ROUTE</div>
                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 10, marginTop: 4 }}>Tunis → Sousse</div>
              </div>
            </div>
            <h3 style={{ margin: '0 0 8px 0', fontSize: 18 }}>Driver {i}</h3>
            <div style={{ display: 'flex', gap: 12, color: '#8A8E99', fontSize: 13 }}>
              <span>⭐ 4.9</span>
              <span>•</span>
              <span>124 Trips</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function RouteIntelPanel() {
  return (
    <div>
      <PanelHeader icon="🗺️" title="Route Intelligence" subtitle="Predictive Demand Engine" />
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 24 }}>
        <div className="admin-glass-panel" style={{ padding: 32, minHeight: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', opacity: 0.5 }}>
            <div style={{ fontSize: 64, filter: 'drop-shadow(0 0 20px #F2D8A7)', animation: 'admin-pulse-glow 2s infinite' }}>🛰️</div>
            <p style={{ fontFamily: 'Orbitron', letterSpacing: '0.2em', color: '#F2D8A7', marginTop: 24 }}>SAT-LINK ENGAGED</p>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            { r: 'Tunis → Sousse', demand: '94%', trend: 'Surging' },
            { r: 'Sfax → Tunis', demand: '78%', trend: 'Stable' },
            { r: 'Hammamet → Nabeul', demand: '45%', trend: 'Low' }
          ].map((r, i) => (
            <div key={i} className="admin-glass-panel" style={{ padding: 20, borderLeft: i === 0 ? '4px solid #ef4444' : '4px solid #F2D8A7' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ fontWeight: 700 }}>{r.r}</span>
                <span style={{ color: i === 0 ? '#ef4444' : '#22c55e', fontSize: 12, fontWeight: 700, fontFamily: 'Orbitron' }}>{r.trend}</span>
              </div>
              <div style={{ height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2 }}>
                <div style={{ width: r.demand, height: '100%', background: i === 0 ? '#ef4444' : '#F2D8A7', boxShadow: `0 0 10px ${i===0 ? '#ef4444' : '#F2D8A7'}` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function PaymentsPanel() {
  return (
    <div>
      <PanelHeader icon="💳" title="Financial Ledger" subtitle="Real-time Transaction Stream" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, marginBottom: 24 }}>
        <div className="admin-glass-panel" style={{ padding: 32, textAlign: 'center' }}>
          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, fontFamily: 'Orbitron' }}>TOTAL REVENUE</div>
          <div style={{ fontSize: 42, fontWeight: 900, color: '#F2D8A7', textShadow: '0 0 20px rgba(212,165,116,0.5)', marginTop: 12 }}>14,250 <span style={{ fontSize: 20 }}>TND</span></div>
        </div>
        <div className="admin-glass-panel" style={{ padding: 32, textAlign: 'center' }}>
          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, fontFamily: 'Orbitron' }}>PLATFORM FEES</div>
          <div style={{ fontSize: 42, fontWeight: 900, color: '#22c55e', textShadow: '0 0 20px rgba(34,197,94,0.5)', marginTop: 12 }}>1,425 <span style={{ fontSize: 20 }}>TND</span></div>
        </div>
        <div className="admin-glass-panel" style={{ padding: 32, textAlign: 'center' }}>
          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, fontFamily: 'Orbitron' }}>PENDING PAYOUTS</div>
          <div style={{ fontSize: 42, fontWeight: 900, color: '#f59e0b', textShadow: '0 0 20px rgba(245,158,11,0.5)', marginTop: 12 }}>840 <span style={{ fontSize: 20 }}>TND</span></div>
        </div>
      </div>
      <div className="admin-glass-panel" style={{ padding: 24 }}>
        <h3 style={{ margin: '0 0 20px 0', fontSize: 16, color: '#8A8E99', fontFamily: 'Orbitron' }}>RECENT TRANSACTIONS</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[1,2,3,4,5].map(i => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', background: 'rgba(255,255,255,0.03)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(34,197,94,0.1)', color: '#22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>↓</div>
                <div>
                  <div style={{ fontWeight: 700 }}>Trip Payment</div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>TXN-{Math.random().toString(36).substring(7).toUpperCase()}</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 800, color: '#F2D8A7' }}>+18.50 TND</div>
                <div style={{ fontSize: 11, color: '#22c55e', marginTop: 4 }}>COMPLETED</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function VerificationPanel() {
  return (
    <div>
      <PanelHeader icon="🔐" title="Identity Verification" subtitle="Security Check Queue" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 24 }}>
        {[1,2,3,4].map(i => (
          <div key={i} className="admin-glass-panel" style={{ padding: 24, display: 'flex', gap: 24 }}>
            <div style={{ width: 120, height: 80, background: 'rgba(255,255,255,0.1)', borderRadius: 8, border: '1px dashed rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: '#DE7E51', boxShadow: '0 0 10px #DE7E51', animation: 'particle-drift 2s infinite linear' }} />
              <span style={{ fontSize: 24, opacity: 0.5 }}>🪪</span>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: 18 }}>Driver User {i}</h3>
                  <div style={{ fontSize: 12, color: '#f59e0b', fontFamily: 'monospace' }}>AWAITING CIN REVIEW</div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="admin-neon-button" style={{ width: 32, height: 32, borderRadius: 8, color: '#22c55e', borderColor: 'rgba(34,197,94,0.3)' }}>✓</button>
                  <button className="admin-neon-button" style={{ width: 32, height: 32, borderRadius: 8, color: '#ef4444', borderColor: 'rgba(239,68,68,0.3)' }}>✕</button>
                </div>
              </div>
              <div style={{ marginTop: 16, height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2 }}>
                <div style={{ width: '85%', height: '100%', background: '#DE7E51', boxShadow: '0 0 10px #DE7E51' }} />
              </div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', marginTop: 8, textAlign: 'right' }}>AI CONFIDENCE: 85%</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function AIInsightsPanel() {
  return (
    <div>
      <PanelHeader icon="🧠" title="Neural Core" subtitle="Advanced Predictive Analytics" />
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        <div className="admin-glass-panel" style={{ padding: 32 }}>
          <h3 style={{ margin: '0 0 24px 0', fontSize: 16, color: '#F2D8A7', fontFamily: 'Orbitron' }}>SYSTEM HEALTH MATRIX</h3>
          <div style={{ height: 300, display: 'flex', alignItems: 'flex-end', gap: 12 }}>
            {[40, 60, 45, 80, 55, 90, 70, 100, 85, 95].map((h, i) => (
              <div key={i} style={{ flex: 1, height: `${h}%`, background: 'linear-gradient(to top, rgba(212,165,116,0.1), #F2D8A7)', borderRadius: '4px 4px 0 0', position: 'relative' }}>
                <div style={{ position: 'absolute', top: -20, left: '50%', transform: 'translateX(-50%)', fontSize: 10, color: '#F7F8F8', fontFamily: 'monospace' }}>{h}%</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="admin-glass-panel admin-holo-card" style={{ padding: 24 }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>🌿</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', fontFamily: 'Orbitron' }}>CARBON OFFSET</div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#22c55e', marginTop: 8 }}>1,240 <span style={{ fontSize: 14 }}>kg CO₂</span></div>
          </div>
          <div className="admin-glass-panel admin-holo-card" style={{ padding: 24 }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>🛡️</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', fontFamily: 'Orbitron' }}>FRAUD THREAT LEVEL</div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#22c55e', marginTop: 8 }}>SECURE</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function SafetyPanel() {
  return (
    <div>
      <PanelHeader icon="🛡️" title="Safety Command" subtitle="Emergency & Alert Center" />
      <div className="admin-glass-panel" style={{ padding: 32, borderTopColor: '#ef4444', boxShadow: 'inset 0 0 50px rgba(239,68,68,0.1)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 16, height: 16, borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 15px #22c55e', animation: 'admin-pulse-glow 2s infinite' }} />
            <h3 style={{ margin: 0, fontSize: 18, fontFamily: 'Orbitron', color: '#22c55e' }}>SYSTEM SECURE - NO ACTIVE SOS</h3>
          </div>
          <button className="admin-neon-button" style={{ padding: '8px 16px', borderRadius: 8, borderColor: 'rgba(239,68,68,0.5)', color: '#ef4444' }}>VIEW ARCHIVE</button>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { type: 'Report', msg: 'User reported reckless driving on Route Sfax → Tunis', time: '2 hrs ago', status: 'Pending Review' },
            { type: 'System', msg: 'Multiple failed OTP attempts from IP 192.168.x.x', time: '5 hrs ago', status: 'Auto-Blocked' },
          ].map((log, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', background: 'rgba(255,255,255,0.03)', borderRadius: 12, borderLeft: '4px solid #f59e0b' }}>
              <div>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontSize: 12, background: 'rgba(245,158,11,0.2)', color: '#f59e0b', padding: '2px 8px', borderRadius: 4, fontFamily: 'Orbitron' }}>{log.type}</span>
                  <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>{log.time}</span>
                </div>
                <div style={{ fontSize: 14 }}>{log.msg}</div>
              </div>
              <div style={{ fontSize: 12, color: '#f59e0b', fontWeight: 700 }}>{log.status}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function SettingsPanel() {
  return (
    <div>
      <PanelHeader icon="⚙️" title="Core Configurations" subtitle="Global Platform Variables" />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div className="admin-glass-panel" style={{ padding: 32 }}>
          <h3 style={{ margin: '0 0 24px 0', fontSize: 16, color: '#F2D8A7', fontFamily: 'Orbitron' }}>PLATFORM LIMITS</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 14 }}>Base Platform Fee</span>
                <span style={{ fontWeight: 700, color: '#F2D8A7' }}>10%</span>
              </div>
              <input type="range" min="0" max="20" defaultValue="10" style={{ width: '100%', accentColor: '#DE7E51' }} />
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 14 }}>Max Trips Per Driver / Day</span>
                <span style={{ fontWeight: 700, color: '#F2D8A7' }}>4</span>
              </div>
              <input type="range" min="1" max="10" defaultValue="4" style={{ width: '100%', accentColor: '#DE7E51' }} />
            </div>
          </div>
        </div>
        
        <div className="admin-glass-panel" style={{ padding: 32 }}>
          <h3 style={{ margin: '0 0 24px 0', fontSize: 16, color: '#F2D8A7', fontFamily: 'Orbitron' }}>SYSTEM TOGGLES</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {['Enable New Registrations', 'Force CIN Verification for Drivers', 'Enable AI Fraud Detection', 'Maintenance Mode'].map((t, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'rgba(255,255,255,0.03)', borderRadius: 12 }}>
                <span style={{ fontSize: 14 }}>{t}</span>
                <div style={{ width: 44, height: 24, borderRadius: 12, background: i === 3 ? 'rgba(255,255,255,0.1)' : '#DE7E51', position: 'relative', cursor: 'pointer' }}>
                  <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#fff', position: 'absolute', top: 2, left: i === 3 ? 2 : 22, transition: '0.2s' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
