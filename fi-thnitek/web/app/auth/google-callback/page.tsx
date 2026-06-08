'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import api from '../../../lib/api'

/**
 * Google OAuth Callback Page
 * 
 * Google redirects here after the user approves sign-in.
 * The access_token is in the URL hash (#access_token=...) for implicit flow.
 * 
 * Flow:
 *   1. Parse access_token from hash
 *   2. Fetch user info from Google's userinfo endpoint
 *   3. POST to our backend /api/auth/google with the user info
 *   4. Save JWT and redirect to the app
 */
export default function GoogleCallbackPage() {
  const router = useRouter()
  const [status, setStatus] = useState<'loading' | 'error'>('loading')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    const hash = window.location.hash.startsWith('#') ? window.location.hash.substring(1) : window.location.hash
    const query = window.location.search.startsWith('?') ? window.location.search.substring(1) : window.location.search
    const params = new URLSearchParams(`${hash}&${query}`)
    const accessToken = params.get('access_token')
    const idToken = params.get('id_token')
    const error = params.get('error')
    const stateParam = params.get('state')

    const parseIdToken = (token: string) => {
      const parts = token.split('.')
      if (parts.length !== 3) throw new Error('Invalid id_token received from Google')
      const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/')
      const decoded = JSON.parse(atob(payload))
      return {
        email: decoded.email,
        name: decoded.name || decoded.email?.split('@')[0],
        google_id: decoded.sub || decoded.id,
        picture: decoded.picture || null,
      }
    }

    if (error || (!accessToken && !idToken)) {
      setErrorMsg(error === 'access_denied'
        ? 'You cancelled the Google Sign-In.'
        : `Google Sign-In failed: ${error || 'no access token or id_token returned.'}`
      )
      setStatus('error')
      return
    }

    // Check if this was initiated by Mobile Expo Go (via state param)
    if (stateParam && accessToken) {
      try {
        const decodedState = JSON.parse(decodeURIComponent(stateParam))
        if (decodedState.returnUri) {
          window.location.href = `${decodedState.returnUri}?access_token=${accessToken}`
          return
        }
      } catch (e) {
        console.warn('Could not parse state param', e)
      }
    }

    const signInWithGoogleUser = async (googleUser: any, idTokenValue?: string) => {
      if (!googleUser?.email) throw new Error('No email returned from Google')
      if (!googleUser?.google_id && !googleUser?.sub && !googleUser?.id) throw new Error('No Google user ID returned')

      const res = await api.post('/api/auth/google', {
        email:     googleUser.email,
        name:      googleUser.name || googleUser.email.split('@')[0],
        google_id: googleUser.google_id || googleUser.sub || googleUser.id,
        picture:   googleUser.picture || null,
        id_token:  idTokenValue,
      })

      localStorage.setItem('fi_token', res.data.token)
      window.dispatchEvent(new Event('storage'))

      const user = res.data.user
      if (!user.phone_verified) {
        router.replace('/auth/verify')
      } else {
        router.replace(user.role === 'admin' ? '/admin' : '/search')
      }
    }

    const fetchGoogleUser = async () => {
      if (idToken && !accessToken) {
        const decodedIdToken = parseIdToken(idToken)
        await signInWithGoogleUser(decodedIdToken, idToken)
        return
      }

      const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
      })
      if (!response.ok) {
        const body = await response.text()
        throw new Error(`Failed to fetch Google user info: ${body}`)
      }
      const googleUser = await response.json()
      await signInWithGoogleUser(googleUser, idToken || undefined)
    }

    fetchGoogleUser().catch(err => {
      console.error('Google callback error:', err)
      setErrorMsg(err?.response?.data?.message || err?.message || 'Google Sign-In failed. Please try again.')
      setStatus('error')
    })
  }, [router])

  if (status === 'error') {
    return (
      <div style={{
        minHeight: '100vh', background: '#050816', display: 'flex', alignItems: 'center',
        justifyContent: 'center', padding: '40px 20px',
      }}>
        <div style={{
          maxWidth: 420, width: '100%', background: 'rgba(20,15,12,0.8)', backdropFilter: 'blur(30px)',
          border: '1px solid rgba(239,68,68,0.3)', borderRadius: 28, padding: '40px', textAlign: 'center',
        }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
          <h2 style={{ color: '#ef4444', fontSize: 20, fontWeight: 700, marginBottom: 12 }}>Sign-In Failed</h2>
          <p style={{ color: '#8A8E99', fontSize: 14, marginBottom: 24 }}>{errorMsg}</p>
          <button
            onClick={() => router.push('/auth/login')}
            style={{
              width: '100%', padding: '14px', borderRadius: 14,
              background: 'linear-gradient(135deg, #DE7E51, #EAA57D)',
              color: '#fff', fontSize: 15, fontWeight: 700, border: 'none', cursor: 'pointer',
            }}
          >
            Back to Login
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#050816', display: 'flex', alignItems: 'center',
      justifyContent: 'center', flexDirection: 'column', gap: 20,
    }}>
      <div style={{
        width: 56, height: 56, border: '3px solid rgba(222,126,81,0.2)', borderTopColor: '#DE7E51',
        borderRadius: '50%', animation: 'spin 0.8s linear infinite',
      }} />
      <p style={{ color: '#8A8E99', fontSize: 15 }}>Signing you in with Google…</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
