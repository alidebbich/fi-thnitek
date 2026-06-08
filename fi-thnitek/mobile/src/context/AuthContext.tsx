import React, { createContext, useContext, useState, useEffect } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import api from '../services/api'

interface User {
  id: string
  phone_number: string
  email?: string | null
  full_name: string
  avatar_url?: string | null
  phone_verified: boolean
  role: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  loading: boolean
  sendOtp: (phone: string, email?: string) => Promise<{ channel: string; message: string; needs_email?: boolean }>
  verifyOtp: (phone: string, otp: string, fullName?: string) => Promise<void>
  login: (phone: string, otp: string, fullName?: string) => Promise<void>
  loginWithEmail: (email: string, password: string) => Promise<void>
  register: (fullName: string, email: string, password: string, phone: string) => Promise<void>
  googleLogin: (googleData: { email: string; name: string; google_id: string; picture: string }) => Promise<void>
  logout: () => Promise<void>
  updateUser: (updates: Partial<User>) => void
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadSession = async () => {
      try {
        const savedToken = await AsyncStorage.getItem('token')
        const savedUser = await AsyncStorage.getItem('user')
        if (savedToken && savedUser) {
          // Validate token is not expired
          const payload = JSON.parse(atob(savedToken.split('.')[1]))
          if (payload.exp && Date.now() / 1000 > payload.exp) {
            await AsyncStorage.multiRemove(['token', 'user'])
          } else {
            api.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`
            setToken(savedToken)
            setUser(JSON.parse(savedUser))
          }
        }
      } catch {
        // Corrupt storage — clear it
        await AsyncStorage.multiRemove(['token', 'user'])
      }
      setLoading(false)
    }
    loadSession()
  }, [])

  const persistSession = async (tok: string, usr: User) => {
    await AsyncStorage.setItem('token', tok)
    await AsyncStorage.setItem('user', JSON.stringify(usr))
    api.defaults.headers.common['Authorization'] = `Bearer ${tok}`
    setToken(tok)
    setUser(usr)
  }

  // ── Send OTP (works with or without a token, email is optional fallback) ──
  const sendOtp = async (phone: string, email?: string): Promise<{ channel: string; message: string; needs_email?: boolean }> => {
    const res = await api.post('/api/auth/send-otp', {
      phone_number: phone,
      email: email || undefined,
    })
    return {
      channel: res.data.channel ?? 'sms',
      message: res.data.message ?? '',
      needs_email: res.data.needs_email ?? false,
    }
  }

  // ── Verify OTP and login (works for both new & existing users) ──
  const verifyOtp = async (phone: string, otp: string, fullName?: string): Promise<void> => {
    const res = await api.post('/api/auth/verify-otp', {
      phone_number: phone,
      otp: otp.trim(),
      full_name: fullName ?? undefined,
    })
    await persistSession(res.data.token, res.data.user)
  }

  // Alias for backwards compat with LoginScreen
  const login = verifyOtp

  // ── Email + password login ──
  const loginWithEmail = async (email: string, password: string): Promise<void> => {
    const res = await api.post('/api/auth/login', { email, password })
    await persistSession(res.data.token, res.data.user)
  }

  // ── Full registration (email + password + phone OTP) ──
  const register = async (fullName: string, email: string, password: string, phone: string): Promise<void> => {
    const res = await api.post('/api/auth/register', {
      full_name: fullName,
      email,
      password,
      phone_number: phone,
    })
    // Store token so subsequent API calls (like send-otp) are authenticated
    await persistSession(res.data.token, res.data.user)
  }

  // ── Google Login ──
  const googleLogin = async (googleData: { email: string; name: string; google_id: string; picture: string }): Promise<void> => {
    const res = await api.post('/api/auth/google', googleData)
    await persistSession(res.data.token, res.data.user)
  }

  const updateUser = (updates: Partial<User>) => {
    if (!user) return
    const updated = { ...user, ...updates }
    setUser(updated)
    AsyncStorage.setItem('user', JSON.stringify(updated))
  }

  const logout = async () => {
    await AsyncStorage.multiRemove(['token', 'user'])
    delete api.defaults.headers.common['Authorization']
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, sendOtp, verifyOtp, login, loginWithEmail, register, googleLogin, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)