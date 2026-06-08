'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import HomePage from './home/HomePage'
import api from '../lib/api'
import { setToken } from '../lib/auth'

export default function RootPage() {
  const router = useRouter()
  const [authenticating, setAuthenticating] = useState(false)

  useEffect(() => {
    // Intercept Google OAuth token in hash fragment (e.g. /#access_token=...)
    if (typeof window !== 'undefined' && window.location.hash.includes('access_token')) {
      setAuthenticating(true)
      const hash = window.location.hash.substring(1)
      const params = new URLSearchParams(hash)
      const accessToken = params.get('access_token')

      if (accessToken) {
        // Clear the hash so it doesn't linger in the URL
        window.history.replaceState({}, document.title, window.location.pathname)
        
        // Fetch user profile from Google using the access token
        fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
          headers: { Authorization: `Bearer ${accessToken}` }
        })
          .then(res => res.json())
          .then(async (googleUser) => {
            if (googleUser.email) {
              // Send Google user data to our backend
              const res = await api.post('/api/auth/google', {
                email: googleUser.email,
                name: googleUser.name,
                google_id: googleUser.id,
                picture: googleUser.picture
              })
              
              setToken(res.data.token)
              window.dispatchEvent(new Event('storage'))

              if (!res.data.user.phone_verified) {
                router.push('/auth/verify')
              } else {
                router.push(res.data.user.role === 'admin' ? '/admin' : '/search')
              }
            } else {
              setAuthenticating(false)
            }
          })
          .catch(err => {
            console.error('Google Auth Error:', err)
            setAuthenticating(false)
          })
      } else {
        setAuthenticating(false)
      }
    }
  }, [router])

  if (authenticating) {
    return (
      <div style={{ minHeight: '100vh', background: '#18191C', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 20 }}>
        <div style={{ width: 60, height: 60, borderRadius: '50%', border: '3px solid rgba(212,165,116,0.2)', borderTopColor: '#F2D8A7', animation: 'spin 1s linear infinite' }} />
        <div style={{ color: '#F7F8F8', fontSize: 16, fontWeight: 600, letterSpacing: '0.05em' }}>Authenticating with Google...</div>
        <style dangerouslySetInnerHTML={{ __html: '@keyframes spin { to { transform: rotate(360deg); } }' }} />
      </div>
    )
  }

  return <HomePage />
}
