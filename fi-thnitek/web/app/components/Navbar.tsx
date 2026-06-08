'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { isAuthenticated, decodeUser, logout, type CurrentUser } from '../../lib/auth'
import { notificationService } from '../../lib/api'

export default function Navbar() {
  const path = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [mounted, setMounted] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const [unreadCount, setUnreadCount] = useState(0)

  const refreshUser = () => {
    setMounted(true)
    setUser(isAuthenticated() ? decodeUser() : null)
  }

  useEffect(() => {
    if (user) {
      notificationService.getUnreadCount().then(setUnreadCount).catch(console.error)
      const interval = setInterval(() => {
        notificationService.getUnreadCount().then(setUnreadCount).catch(console.error)
      }, 30000)
      return () => clearInterval(interval)
    }
  }, [user])

  useEffect(() => {
    refreshUser()

    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'fi_token') refreshUser()
    }
    window.addEventListener('storage', onStorage)

    const onClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('storage', onStorage)
      document.removeEventListener('mousedown', onClick)
    }
  }, [])

  useEffect(() => { refreshUser() }, [path])

  const handleLogout = () => {
    logout()
    setUser(null)
    setDropdownOpen(false)
    setMenuOpen(false)
    router.push('/')
  }

  const initials = user?.full_name?.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase() ?? '?'

  const PUBLIC_LINKS = [
    { href: '/', label: 'Home' },
    { href: '#about', label: 'About' },
    { href: '#safety', label: 'Safety' },
  ]

  const PROTECTED_LINKS = [
    { href: '/search', label: 'Search Trips' },
    { href: '/post-trip', label: 'Post Trip' },
    { href: '/bookings', label: 'My Bookings' },
  ]

  return (
    <>
      {mounted && user && !user.phone_verified && path !== '/auth/verify' && (
        <div style={{
          background: 'linear-gradient(90deg, #DE7E51, #EAA57D)',
          color: '#fff', textAlign: 'center', padding: '10px', fontSize: 14, fontWeight: 600,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10
        }}>
          ⚠️ Verify your number to unlock all platform features
          <Link href="/auth/verify" style={{ textDecoration: 'underline', color: '#fff' }}>Verify Now →</Link>
        </div>
      )}

      <nav style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: scrolled ? 'rgba(24,25,28,0.98)' : 'rgba(34,36,41,0.85)',
        borderBottom: '1px solid rgba(222,126,81,0.15)',
        backdropFilter: 'blur(24px)',
        transition: 'background 0.3s, box-shadow 0.3s',
        boxShadow: scrolled ? '0 4px 40px rgba(0,0,0,0.35)' : 'none',
      }}>
        <div style={{ maxWidth: 1320, margin: '0 auto', padding: '0 28px', height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}>
            <img src="/logo.svg?v=3" alt="Logo" style={{ height: 40, width: 'auto', objectFit: 'contain' }} />
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <span style={{ fontSize: 22, fontWeight: 900, color: '#F7F8F8', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                Fi <span style={{ color: '#DE7E51' }}>Thnitek</span>
              </span>
              <span style={{ fontSize: 10, fontWeight: 600, color: '#8A8E99', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Futuristic Carpooling
              </span>
            </div>
          </Link>

          <div className="hidden md:flex" style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {(!user ? PUBLIC_LINKS : PROTECTED_LINKS).map(({ href, label }) => {
              const active = path === href || (href !== '/' && path.startsWith(href + '/'))
              return (
                <Link
                  key={href} href={href}
                  style={{
                    padding: '8px 18px', borderRadius: 12, fontSize: 14, fontWeight: 600,
                    textDecoration: 'none', transition: 'all 0.2s',
                    background: active ? 'rgba(222,126,81,0.15)' : 'transparent',
                    color: active ? '#DE7E51' : '#8A8E99',
                    border: active ? '1px solid rgba(222,126,81,0.3)' : '1px solid transparent',
                  }}
                  onMouseOver={e => {
                    if (!active) {
                      e.currentTarget.style.color = '#F7F8F8'
                      e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
                    }
                  }}
                  onMouseOut={e => {
                    if (!active) {
                      e.currentTarget.style.color = '#8A8E99'
                      e.currentTarget.style.background = 'transparent'
                    }
                  }}
                >
                  {label}
                </Link>
              )
            })}

            {mounted && user?.role === 'admin' && (
              <Link
                href="/admin"
                style={{
                  padding: '8px 18px', borderRadius: 12, fontSize: 14, fontWeight: 700,
                  textDecoration: 'none', transition: 'all 0.2s',
                  background: path === '/admin' ? 'rgba(222,126,81,0.2)' : 'rgba(222,126,81,0.08)',
                  color: '#DE7E51',
                  border: '1px solid rgba(222,126,81,0.3)',
                  display: 'flex', alignItems: 'center', gap: 6,
                }}
              >
                ⚡ Admin
              </Link>
            )}
          </div>

          {mounted && (
            <div className="hidden md:flex" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {!user ? (
                <>
                  <Link href="/auth/login" style={{
                    color: '#F7F8F8', fontSize: 14, fontWeight: 600, textDecoration: 'none',
                    padding: '9px 16px', borderRadius: 14, transition: 'all 0.2s'
                  }}
                    onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                    onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                  >
                    Log In
                  </Link>
                  <Link href="/auth/register" style={{
                    padding: '9px 24px', borderRadius: 14, background: '#DE7E51',
                    color: '#F7F8F8', fontSize: 14, fontWeight: 700, textDecoration: 'none',
                    boxShadow: '0 4px 14px rgba(222,126,81,0.35)', transition: 'all 0.2s',
                  }}
                    onMouseOver={e => { e.currentTarget.style.background = '#EAA57D'; e.currentTarget.style.transform = 'translateY(-1px)' }}
                    onMouseOut={e => { e.currentTarget.style.background = '#DE7E51'; e.currentTarget.style.transform = 'translateY(0)' }}
                  >
                    Register
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/notifications" style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: '50%', background: 'rgba(222,126,81,0.1)', color: '#DE7E51', textDecoration: 'none', transition: 'all 0.2s' }}>
                    <span style={{ fontSize: 20 }}>🔔</span>
                    {unreadCount > 0 && (
                      <span style={{ position: 'absolute', top: -2, right: -2, background: '#DE7E51', color: '#fff', fontSize: 10, fontWeight: 'bold', width: 18, height: 18, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #222429' }}>
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    )}
                  </Link>
                  <Link href="/messages" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: '50%', background: 'rgba(222,126,81,0.1)', color: '#DE7E51', textDecoration: 'none', transition: 'all 0.2s' }}>
                    <span style={{ fontSize: 20 }}>✉️</span>
                  </Link>

                  <div ref={dropdownRef} style={{ position: 'relative' }}>
                    <button
                      onClick={() => setDropdownOpen(v => !v)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 10,
                        background: dropdownOpen ? 'rgba(222,126,81,0.15)' : 'rgba(34,36,41,0.8)',
                        border: `1px solid ${dropdownOpen ? 'rgba(222,126,81,0.4)' : 'rgba(222,126,81,0.2)'}`,
                        borderRadius: 14, padding: '7px 14px 7px 7px', cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                    >
                      <div style={{
                        width: 32, height: 32, borderRadius: '50%',
                        background: 'linear-gradient(135deg, #DE7E51, #EAA57D)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 12, fontWeight: 800, color: '#F7F8F8', flexShrink: 0,
                        overflow: 'hidden'
                      }}>
                        {user.avatar_url ? (
                          <img src={user.avatar_url.startsWith('/uploads') ? `http://localhost:5000${user.avatar_url}` : user.avatar_url} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          initials
                        )}
                      </div>
                      <div style={{ textAlign: 'left', minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <p style={{ color: '#F7F8F8', fontSize: 13, fontWeight: 700, lineHeight: 1.2, whiteSpace: 'nowrap', maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {user.full_name}
                          </p>
                          {user.phone_verified && <span style={{ fontSize: 12 }} title="Verified Phone">✔️</span>}
                        </div>
                      </div>
                      <span style={{ color: '#8A8E99', fontSize: 10, transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>▼</span>
                    </button>

                    {dropdownOpen && (
                      <div style={{
                        position: 'absolute', top: 'calc(100% + 10px)', right: 0,
                        background: '#222429', border: '1px solid rgba(222,126,81,0.2)',
                        borderRadius: 20, padding: 8, minWidth: 220,
                        boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 0 30px rgba(222,126,81,0.06)',
                        backdropFilter: 'blur(20px)', zIndex: 200,
                        animation: 'slide-up 0.15s ease',
                      }}>
                        <div style={{ padding: '12px 16px 14px', borderBottom: '1px solid rgba(222,126,81,0.1)', marginBottom: 6 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{
                              width: 40, height: 40, borderRadius: '50%',
                              background: 'linear-gradient(135deg, #DE7E51, #EAA57D)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: 15, fontWeight: 800, color: '#F7F8F8', flexShrink: 0,
                              overflow: 'hidden'
                            }}>
                              {user.avatar_url ? (
                                <img src={user.avatar_url.startsWith('/uploads') ? `http://localhost:5000${user.avatar_url}` : user.avatar_url} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              ) : (
                                initials
                              )}
                            </div>
                            <div>
                              <p style={{ color: '#F7F8F8', fontWeight: 700, fontSize: 14 }}>{user.full_name}</p>
                              <p style={{ color: user.phone_verified ? '#22c55e' : '#f59e0b', fontSize: 11, marginTop: 2, fontWeight: 600 }}>
                                {user.phone_verified ? '✓ Verified User' : '⚠️ Phone Unverified'}
                              </p>
                            </div>
                          </div>
                        </div>

                        {[
                          { href: '/profile', icon: '👤', label: 'My Profile' },
                          { href: '/settings', icon: '⚙️', label: 'Settings' },
                        ].map(item => (
                          <Link
                            key={item.href} href={item.href} onClick={() => setDropdownOpen(false)}
                            style={{
                              display: 'flex', alignItems: 'center', gap: 12, padding: '11px 16px', borderRadius: 12, textDecoration: 'none',
                              color: '#F7F8F8', fontSize: 14, fontWeight: 500, transition: 'all 0.15s',
                            }}
                            onMouseOver={e => { e.currentTarget.style.background = 'rgba(222,126,81,0.1)' }}
                            onMouseOut={e => { e.currentTarget.style.background = 'transparent' }}
                          >
                            <span style={{ fontSize: 16 }}>{item.icon}</span> {item.label}
                          </Link>
                        ))}

                        <div style={{ height: 1, background: 'rgba(222,126,81,0.1)', margin: '6px 0' }} />
                        <button
                          onClick={handleLogout}
                          style={{
                            width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '11px 16px', borderRadius: 12, border: 'none',
                            background: 'transparent', color: '#DE7E51', fontSize: 14, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s', textAlign: 'left',
                          }}
                          onMouseOver={e => e.currentTarget.style.background = 'rgba(222,126,81,0.1)'}
                          onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                        >
                          <span style={{ fontSize: 16 }}>🚪</span> Sign Out
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden"
            style={{
              background: 'rgba(222,126,81,0.1)', border: '1px solid rgba(222,126,81,0.2)',
              borderRadius: 12, padding: 8, color: '#DE7E51', cursor: 'pointer',
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16m-7 6h7" /></svg>
          </button>
        </div>

        {menuOpen && mounted && (
          <div className="md:hidden" style={{
            position: 'absolute', top: '100%', left: 0, right: 0,
            background: '#222429', borderBottom: '1px solid rgba(222,126,81,0.2)',
            padding: 20, display: 'flex', flexDirection: 'column', gap: 12,
            boxShadow: '0 20px 40px rgba(0,0,0,0.5)', zIndex: 90,
          }}>
            {(!user ? PUBLIC_LINKS : PROTECTED_LINKS).map(({ href, label }) => (
              <Link key={href} href={href} onClick={() => setMenuOpen(false)} style={{ color: '#F7F8F8', fontSize: 16, fontWeight: 600, padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', textDecoration: 'none' }}>
                {label}
              </Link>
            ))}
            {!user ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 10 }}>
                <Link href="/auth/login" onClick={() => setMenuOpen(false)} style={{ textAlign: 'center', padding: '12px', borderRadius: 12, background: 'rgba(255,255,255,0.05)', color: '#F7F8F8', fontWeight: 600, textDecoration: 'none' }}>Log In</Link>
                <Link href="/auth/register" onClick={() => setMenuOpen(false)} style={{ textAlign: 'center', padding: '12px', borderRadius: 12, background: '#DE7E51', color: '#F7F8F8', fontWeight: 600, textDecoration: 'none' }}>Register</Link>
              </div>
            ) : (
              <button onClick={handleLogout} style={{ marginTop: 10, padding: '12px', borderRadius: 12, background: 'rgba(222,126,81,0.1)', color: '#DE7E51', fontWeight: 600, border: 'none', cursor: 'pointer' }}>Sign Out</button>
            )}
          </div>
        )}
      </nav>
      <style>{`@keyframes slide-up { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }`}</style>
    </>
  )
}
