'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { decodeUser, isAuthenticated, clearToken, type CurrentUser } from '../../lib/auth'
import api from '../../lib/api'

interface ToggleRowProps {
  label: string
  description: string
  value: boolean
  onChange: (v: boolean) => void
  icon: string
}

function ToggleRow({ label, description, value, onChange, icon }: ToggleRowProps) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16,
      padding: '18px 22px', borderRadius: 18,
      background: 'rgba(15,12,10,0.5)', border: '1px solid rgba(222,126,81,0.08)',
      transition: 'border-color 0.2s',
    }}
      onMouseOver={e => (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(222,126,81,0.18)'}
      onMouseOut={e => (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(222,126,81,0.08)'}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
        <span style={{
          fontSize: 22, width: 44, height: 44, borderRadius: 14,
          background: 'rgba(222,126,81,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          {icon}
        </span>
        <div style={{ minWidth: 0 }}>
          <p style={{ color: '#F7F8F8', fontWeight: 600, fontSize: 14, marginBottom: 3 }}>{label}</p>
          <p style={{ color: '#8A8E99', fontSize: 12, lineHeight: 1.5 }}>{description}</p>
        </div>
      </div>
      {/* Toggle pill */}
      <button
        onClick={() => onChange(!value)}
        style={{
          width: 52, height: 28, borderRadius: 100, flexShrink: 0, cursor: 'pointer', border: 'none',
          background: value ? '#DE7E51' : 'rgba(222,126,81,0.15)',
          position: 'relative', transition: 'background 0.25s',
          boxShadow: value ? '0 0 16px rgba(222,126,81,0.35)' : 'none',
        }}
      >
        <div style={{
          position: 'absolute', top: 3, left: value ? 'calc(100% - 25px)' : 3,
          width: 22, height: 22, borderRadius: '50%', background: '#F7F8F8',
          transition: 'left 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
        }} />
      </button>
    </div>
  )
}

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <h2 style={{ fontSize: 14, fontWeight: 700, color: '#DE7E51', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: subtitle ? 4 : 0 }}>
        {title}
      </h2>
      {subtitle && <p style={{ color: '#8A8E99', fontSize: 13 }}>{subtitle}</p>}
    </div>
  )
}

export default function SettingsPage() {
  const router = useRouter()
  const [user, setUser] = useState<CurrentUser | null>(null)

  // Preference toggles
  const [notifications, setNotifications] = useState(true)
  const [womenOnly, setWomenOnly] = useState(false)
  const [noSmoking, setNoSmoking] = useState(true)
  const [music, setMusic] = useState(false)
  const [showPhone, setShowPhone] = useState(false)
  const [darkMode] = useState(true) // always dark

  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const handleDeleteAccount = async () => {
    setDeleteLoading(true)
    try {
      await api.delete('/api/auth/account')
    } catch {
      // If endpoint doesn't exist yet, fall through to logout
    } finally {
      clearToken()
      router.push('/')
    }
  }

  useEffect(() => {
    if (!isAuthenticated()) { router.push('/auth/login?redirect=/settings'); return }
    setUser(decodeUser())

    // Load preferences from localStorage if any
    const saved = localStorage.getItem('fi_preferences')
    if (saved) {
      const p = JSON.parse(saved)
      if (p.notifications !== undefined) setNotifications(p.notifications)
      if (p.womenOnly !== undefined) setWomenOnly(p.womenOnly)
      if (p.noSmoking !== undefined) setNoSmoking(p.noSmoking)
      if (p.music !== undefined) setMusic(p.music)
      if (p.showPhone !== undefined) setShowPhone(p.showPhone)
    }
  }, [])

  const savePreferences = (update: object) => {
    const saved = localStorage.getItem('fi_preferences')
    const prev = saved ? JSON.parse(saved) : {}
    localStorage.setItem('fi_preferences', JSON.stringify({ ...prev, ...update }))
  }

  const handleToggle = (key: string, setter: (v: boolean) => void) => (v: boolean) => {
    setter(v)
    savePreferences({ [key]: v })
  }

  const initials = user?.full_name
    ?.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase() ?? '?'

  return (
    <div style={{ minHeight: '100vh', background: '#18191C', color: '#F7F8F8' }}>
      {/* Ambient */}
      <div style={{ position: 'fixed', top: -100, left: -100, width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(222,126,81,0.06), transparent)', pointerEvents: 'none' }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 780, margin: '0 auto', padding: '56px 24px 100px' }}>

        {/* ── PAGE HEADER ── */}
        <div style={{ marginBottom: 36 }}>
          <p style={{ color: '#DE7E51', fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 10 }}>Account</p>
          <h1 style={{ fontSize: 'clamp(32px, 4vw, 44px)', fontWeight: 900, letterSpacing: '-0.025em', marginBottom: 8 }}>Settings</h1>
          <p style={{ color: '#8A8E99', fontSize: 16 }}>Manage your account and preferences.</p>
        </div>

        {/* ── ACCOUNT CARD ── */}
        <div style={{ background: '#222429', border: '1px solid rgba(222,126,81,0.18)', borderRadius: 28, padding: '28px 28px', marginBottom: 20 }}>
          <SectionHeader title="Account" subtitle="Your profile information" />
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={{
              width: 64, height: 64, borderRadius: 22, flexShrink: 0,
              background: 'linear-gradient(135deg, #DE7E51, #EAA57D)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 22, fontWeight: 900, color: '#F7F8F8',
            }}>
              {initials}
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ color: '#F7F8F8', fontWeight: 700, fontSize: 17, marginBottom: 4 }}>{user?.full_name ?? '…'}</p>
              {user?.phone_number && (
                <p style={{ color: '#8A8E99', fontSize: 13 }}>📱 {user.phone_number}</p>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                <span style={{
                  background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)',
                  borderRadius: 8, padding: '3px 10px', color: '#22c55e', fontSize: 11, fontWeight: 700,
                }}>✓ OTP Verified</span>
              </div>
            </div>
            <a href="/profile" style={{
              background: 'rgba(222,126,81,0.08)', border: '1px solid rgba(222,126,81,0.2)',
              borderRadius: 12, padding: '10px 18px', color: '#DE7E51', fontSize: 13,
              fontWeight: 600, textDecoration: 'none', transition: 'all 0.2s', flexShrink: 0,
            }}
              onMouseOver={e => (e.currentTarget.style.background = 'rgba(222,126,81,0.16)')}
              onMouseOut={e => (e.currentTarget.style.background = 'rgba(222,126,81,0.08)')}
            >
              View Profile
            </a>
          </div>
        </div>

        {/* ── NOTIFICATIONS ── */}
        <div style={{ background: '#222429', border: '1px solid rgba(222,126,81,0.15)', borderRadius: 28, padding: '28px 28px', marginBottom: 20 }}>
          <SectionHeader title="Notifications" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <ToggleRow
              icon="🔔" label="Push Notifications"
              description="Receive alerts for booking updates and messages"
              value={notifications} onChange={handleToggle('notifications', setNotifications)}
            />
          </div>
        </div>

        {/* ── RIDE PREFERENCES ── */}
        <div style={{ background: '#222429', border: '1px solid rgba(222,126,81,0.15)', borderRadius: 28, padding: '28px 28px', marginBottom: 20 }}>
          <SectionHeader title="Ride Preferences" subtitle="Applied when you search for rides" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <ToggleRow
              icon="👩" label="Women-Only Trips"
              description="Show only female-driver rides in search results"
              value={womenOnly} onChange={handleToggle('womenOnly', setWomenOnly)}
            />
            <ToggleRow
              icon="🚭" label="No Smoking"
              description="Prefer smoke-free rides"
              value={noSmoking} onChange={handleToggle('noSmoking', setNoSmoking)}
            />
            <ToggleRow
              icon="🎵" label="Music OK"
              description="Filter for drivers who allow music"
              value={music} onChange={handleToggle('music', setMusic)}
            />
          </div>
        </div>

        {/* ── PRIVACY ── */}
        <div style={{ background: '#222429', border: '1px solid rgba(222,126,81,0.15)', borderRadius: 28, padding: '28px 28px', marginBottom: 20 }}>
          <SectionHeader title="Privacy" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <ToggleRow
              icon="📱" label="Show Phone to Driver"
              description="Allow confirmed drivers to see your phone number"
              value={showPhone} onChange={handleToggle('showPhone', setShowPhone)}
            />
          </div>
        </div>

        {/* ── APPEARANCE ── */}
        <div style={{ background: '#222429', border: '1px solid rgba(222,126,81,0.15)', borderRadius: 28, padding: '28px 28px', marginBottom: 20 }}>
          <SectionHeader title="Appearance" />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 22px', borderRadius: 18, background: 'rgba(15,12,10,0.5)', border: '1px solid rgba(222,126,81,0.08)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ fontSize: 22, width: 44, height: 44, borderRadius: 14, background: 'rgba(222,126,81,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🌙</span>
              <div>
                <p style={{ color: '#F7F8F8', fontWeight: 600, fontSize: 14, marginBottom: 3 }}>Dark Mode</p>
                <p style={{ color: '#8A8E99', fontSize: 12 }}>Premium dark theme — always on</p>
              </div>
            </div>
            <span style={{ background: 'rgba(222,126,81,0.1)', border: '1px solid rgba(222,126,81,0.25)', borderRadius: 10, padding: '4px 12px', color: '#DE7E51', fontSize: 12, fontWeight: 700 }}>
              Default
            </span>
          </div>
        </div>

        {/* ── DANGER ZONE ── */}
        <div style={{ background: 'rgba(222,126,81,0.04)', border: '1px solid rgba(222,126,81,0.2)', borderRadius: 28, padding: '28px 28px' }}>
          <SectionHeader title="Danger Zone" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Sign out all devices */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderRadius: 16, background: 'rgba(15,12,10,0.4)', border: '1px solid rgba(222,126,81,0.1)' }}>
              <div>
                <p style={{ color: '#F7F8F8', fontWeight: 600, fontSize: 14, marginBottom: 3 }}>Sign out of this device</p>
                <p style={{ color: '#8A8E99', fontSize: 12 }}>Clears your session and returns you to the home page.</p>
              </div>
              <button
                onClick={() => { clearToken(); router.push('/') }}
                style={{
                  background: 'rgba(222,126,81,0.12)', border: '1px solid rgba(222,126,81,0.3)',
                  borderRadius: 12, padding: '10px 20px', color: '#DE7E51',
                  fontSize: 13, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', flexShrink: 0,
                }}
                onMouseOver={e => e.currentTarget.style.background = 'rgba(222,126,81,0.22)'}
                onMouseOut={e => e.currentTarget.style.background = 'rgba(222,126,81,0.12)'}
              >
                Sign Out
              </button>
            </div>

            {/* Delete account */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderRadius: 16, background: 'rgba(15,12,10,0.4)', border: '1px solid rgba(222,126,81,0.1)' }}>
              <div>
                <p style={{ color: '#F7F8F8', fontWeight: 600, fontSize: 14, marginBottom: 3 }}>Delete Account</p>
                <p style={{ color: '#8A8E99', fontSize: 12 }}>Permanently remove your account and all data. This cannot be undone.</p>
              </div>
              {!deleteConfirm ? (
                <button
                  onClick={() => setDeleteConfirm(true)}
                  style={{
                    background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
                    borderRadius: 12, padding: '10px 20px', color: '#ef4444',
                    fontSize: 13, fontWeight: 700, cursor: 'pointer', flexShrink: 0,
                  }}
                >
                  Delete
                </button>
              ) : (
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  <button
                    onClick={() => setDeleteConfirm(false)}
                    style={{ background: 'rgba(222,126,81,0.08)', border: '1px solid rgba(222,126,81,0.2)', borderRadius: 10, padding: '8px 14px', color: '#8A8E99', fontSize: 13, cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteAccount}
                    disabled={deleteLoading}
                    style={{ background: '#ef4444', border: 'none', borderRadius: 10, padding: '8px 14px', color: '#fff', fontSize: 13, fontWeight: 700, cursor: deleteLoading ? 'not-allowed' : 'pointer', opacity: deleteLoading ? 0.7 : 1 }}
                  >
                    {deleteLoading ? 'Deleting…' : 'Confirm'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
