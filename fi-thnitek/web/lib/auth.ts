// Auth utilities
export const isAuthenticated = (): boolean => {
  if (typeof window === 'undefined') return false
  const token = localStorage.getItem('fi_token')
  if (!token) return false
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return false
    const payload = JSON.parse(atob(parts[1]))
    // Check expiry
    if (payload.exp && Date.now() / 1000 > payload.exp) {
      localStorage.removeItem('fi_token')
      return false
    }
    // Valid if has an id (email/password users AND google users)
    return !!(payload.sub || payload.id)
  } catch {
    return false
  }
}

export const getToken = (): string | null => {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('fi_token')
}

export const setToken = (token: string): void => {
  if (typeof window === 'undefined') return
  localStorage.setItem('fi_token', token)
}

export const clearToken = (): void => {
  if (typeof window === 'undefined') return
  localStorage.removeItem('fi_token')
}

export const logout = (): void => {
  clearToken()
  window.location.href = '/'
}

export const redirectToLoginIfNeeded = (redirectPath?: string): void => {
  if (!isAuthenticated()) {
    const loginUrl = redirectPath ? `/auth/login?redirect=${encodeURIComponent(redirectPath)}` : '/auth/login'
    window.location.href = loginUrl
  }
}

/**
 * Decode the JWT payload stored in localStorage to get basic user info.
 * Returns null if not logged in or token is malformed.
 */
export interface CurrentUser {
  sub: string
  id: string
  phone_number: string
  email: string | null
  full_name: string
  role: string
  phone_verified: boolean
  avatar_url?: string
  email_verified?: boolean
  country?: string
  state?: string
  city?: string
  postal_code?: string
  address?: string
  cin_front_url?: string
  cin_back_url?: string
  license_url?: string
  selfie_url?: string
}

export const decodeUser = (): CurrentUser | null => {
  const token = getToken()
  if (!token) return null
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const payload = JSON.parse(atob(parts[1]))
    // Check expiry
    if (payload.exp && Date.now() / 1000 > payload.exp) {
      localStorage.removeItem('fi_token')
      return null
    }
    return {
      sub:            payload.sub ?? payload.id ?? '',
      id:             payload.sub ?? payload.id ?? '',
      full_name:      payload.full_name ?? payload.name ?? 'User',
      phone_number:   payload.phone_number ?? '',
      email:          payload.email ?? null,
      role:           payload.role ?? 'user',
      phone_verified: payload.phone_verified ?? false,
      avatar_url:     payload.avatar_url,
    }
  } catch {
    return null
  }
}

export const isAdmin = (): boolean => decodeUser()?.role === 'admin'
