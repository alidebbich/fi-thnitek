import React, { useState, useRef, useEffect } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
  Animated, Easing, ScrollView, Image,
} from 'react-native'
import { useAuth } from '../context/AuthContext'
import * as WebBrowser from 'expo-web-browser'
import * as Google from 'expo-auth-session/providers/google'
import { makeRedirectUri } from 'expo-auth-session'
import LogoMark from '../components/LogoMark'

WebBrowser.maybeCompleteAuthSession()

// ─── Google OAuth Client IDs ───────────────────────────────────────────────
// Web client ID: used by expo-auth-session's Expo Go proxy
const GOOGLE_WEB_CLIENT_ID     = '964036534072-a6sitvc1dq71uh2crhs97dst5lv4thib.apps.googleusercontent.com'
// Android + iOS client IDs: create these in Google Cloud Console
// Android: Credentials → Create → Android → package com.fithnitek.mobile + SHA-1 fingerprint
// iOS: Credentials → Create → iOS → bundle ID from app.json ios.bundleIdentifier
const GOOGLE_ANDROID_CLIENT_ID = 'YOUR_ANDROID_CLIENT_ID_HERE.apps.googleusercontent.com'
const GOOGLE_IOS_CLIENT_ID     = 'YOUR_IOS_CLIENT_ID_HERE.apps.googleusercontent.com'

export default function LoginScreen({ navigation }: any) {
  const { loginWithEmail, googleLogin } = useAuth()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [showPassword, setShowPassword]   = useState(false)

  // ── Google Auth via expo-auth-session/providers/google ──────────────────
  // This uses the Expo auth proxy which correctly handles Expo Go redirects.
  // In production builds, set androidClientId and iosClientId to your native OAuth clients.
  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId: GOOGLE_WEB_CLIENT_ID,
    androidClientId: GOOGLE_ANDROID_CLIENT_ID,
    iosClientId: GOOGLE_IOS_CLIENT_ID,
    scopes: ['openid', 'profile', 'email'],
    redirectUri: makeRedirectUri({
      useProxy: true,
      scheme: 'fithnitek',
    }),
  })

  useEffect(() => {
    if (response?.type === 'success') {
      const { authentication } = response
      if (authentication?.accessToken) {
        handleGoogleAuth(authentication.accessToken)
      } else {
        Alert.alert('Google Sign-In Failed', 'No access token received from Google.')
      }
    } else if (response?.type === 'error') {
      console.warn('Google auth error response:', response.error)
      Alert.alert('Google Sign-In Failed', response.error?.message || 'Google authentication was cancelled or failed.')
    }
  }, [response])

  const handleGoogleAuth = async (accessToken: string) => {
    setGoogleLoading(true)
    try {
      const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
      })
      if (!userInfoResponse.ok) {
        const errText = await userInfoResponse.text()
        console.error('Google userinfo error:', errText)
        throw new Error('Failed to fetch user info from Google')
      }
      const userInfo = await userInfoResponse.json()
      const googleId = userInfo.sub || userInfo.id
      if (!googleId || !userInfo.email) {
        throw new Error('Google did not return a valid user id or email.')
      }
      await googleLogin({
        email:     userInfo.email,
        name:      userInfo.name || userInfo.email.split('@')[0],
        google_id: googleId,
        picture:   userInfo.picture || null,
      })
    } catch (err: any) {
      Alert.alert('Google Sign-In Failed', err?.message || 'Could not authenticate with Google.')
    } finally {
      setGoogleLoading(false)
    }
  }

  const handleGooglePress = async () => {
    if (!request) {
      Alert.alert('Not Ready', 'Google Sign-In is still loading. Please wait a moment and try again.')
      return
    }
    setGoogleLoading(true)
    try {
      await promptAsync()
    } catch (err) {
      console.warn('promptAsync error:', err)
      Alert.alert('Google Sign-In Failed', 'An error occurred while opening the browser.')
    } finally {
      // googleLoading is cleared in the useEffect response handler
      setGoogleLoading(false)
    }
  }

  // ── Animations ─────────────────────────────────────────────────────────────
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(40)).current
  const cardAnim  = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(cardAnim,  { toValue: 1, duration: 400, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start()
  }, [])

  // ── Email Login ────────────────────────────────────────────────────────────
  const handleLogin = async () => {
    if (!email.trim()) return Alert.alert('Missing Info', 'Please enter your email address.')
    if (!password)     return Alert.alert('Missing Info', 'Please enter your password.')
    setLoading(true)
    try {
      await loginWithEmail(email.trim(), password)
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Invalid email or password.'
      Alert.alert('Login Failed', msg)
    } finally {
      setLoading(false)
    }
  }

  const isAnyLoading = loading || googleLoading

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {/* Background blobs */}
        <View style={styles.glowOrb} />
        <View style={styles.glowOrb2} />

        {/* Header */}
        <Animated.View style={[{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }, { marginTop: 60, marginBottom: 30 }]}>
          <View style={{ alignSelf: 'center', marginBottom: 14 }}>
            <LogoMark size={48} backgroundColor="transparent" />
          </View>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Log in to your Fi Thnitek account</Text>
        </Animated.View>

        {/* Form Card */}
        <Animated.View style={[styles.card, {
          opacity: cardAnim,
          transform: [{ translateY: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
        }]}>

          <Text style={styles.fieldLabel}>EMAIL ADDRESS</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="name@example.com"
              placeholderTextColor="#5C6066"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              editable={!isAnyLoading}
            />
          </View>

          <Text style={styles.fieldLabel}>PASSWORD</Text>
          <View style={[styles.inputContainer, { flexDirection: 'row', alignItems: 'center' }]}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="••••••••"
              placeholderTextColor="#5C6066"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              returnKeyType="done"
              onSubmitEditing={handleLogin}
              editable={!isAnyLoading}
            />
            <TouchableOpacity onPress={() => setShowPassword(v => !v)} style={{ paddingLeft: 8 }}>
              <Text style={{ color: '#DE7E51', fontSize: 13, fontWeight: '600' }}>
                {showPassword ? 'Hide' : 'Show'}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')} style={{ alignSelf: 'flex-end', marginBottom: 20, marginTop: 4 }}>
            <Text style={{ color: '#DE7E51', fontSize: 13, fontWeight: '600' }}>Forgot password?</Text>
          </TouchableOpacity>

          {/* Login Button */}
          <TouchableOpacity
            style={[styles.primaryBtn, (!email || !password || isAnyLoading) && styles.primaryBtnDisabled]}
            onPress={handleLogin}
            disabled={!email || !password || isAnyLoading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color="#F7F8F8" />
              : <Text style={styles.primaryBtnText}>Log In →</Text>
            }
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Google Sign-In Button */}
          <TouchableOpacity
            style={[styles.googleBtn, (isAnyLoading || !request) && styles.googleBtnDisabled]}
            activeOpacity={0.85}
            onPress={handleGooglePress}
            disabled={isAnyLoading || !request}
          >
            {googleLoading
              ? <ActivityIndicator color="#333" style={{ marginRight: 10 }} />
              : <Image source={{ uri: 'https://cdn1.iconfinder.com/data/icons/google-s-logo/150/Google_Icons-09-512.png' }} style={{ width: 22, height: 22, marginRight: 10 }} />
            }
            <Text style={styles.googleBtnText}>
              {googleLoading ? 'Signing in…' : 'Continue with Google'}
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Footer */}
        <Text style={styles.footer}>By signing in, you agree to our Terms &amp; Conditions</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.registerRow} activeOpacity={0.7}>
          <Text style={styles.registerHint}>New here? </Text>
          <Text style={styles.registerLink}>Create an account →</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: '#18191C' },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 50 },

  glowOrb: {
    position: 'absolute', top: -120, right: -80, width: 340, height: 340,
    borderRadius: 170, backgroundColor: '#DE7E51', opacity: 0.07,
  },
  glowOrb2: {
    position: 'absolute', bottom: -100, left: -80, width: 280, height: 280,
    borderRadius: 140, backgroundColor: '#F2D8A7', opacity: 0.05,
  },

  title:    { textAlign: 'center', fontSize: 28, fontWeight: '900', color: '#F7F8F8', letterSpacing: -0.5 },
  subtitle: { textAlign: 'center', color: '#8A8E99', marginTop: 8, fontSize: 14 },

  card: {
    backgroundColor: '#222429', borderRadius: 28,
    padding: 26, marginBottom: 20,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.15)',
    shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 30,
    shadowOffset: { width: 0, height: 12 }, elevation: 12,
  },
  fieldLabel: {
    color: '#5C6066', fontSize: 11, fontWeight: '700',
    letterSpacing: 1, marginBottom: 8, marginTop: 10,
  },
  inputContainer: {
    width: '100%', backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 4,
  },
  input: { color: '#FFF', fontSize: 16 },

  primaryBtn: {
    borderRadius: 16, backgroundColor: '#DE7E51', paddingVertical: 17,
    alignItems: 'center',
    shadowColor: '#DE7E51', shadowOpacity: 0.45, shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 }, elevation: 10,
    marginBottom: 8,
  },
  primaryBtnDisabled: { opacity: 0.5 },
  primaryBtnText: { color: '#F7F8F8', fontSize: 16, fontWeight: '800' },

  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 18, gap: 12 },
  dividerLine: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.07)' },
  dividerText: { color: 'rgba(255,255,255,0.25)', fontSize: 12, fontWeight: '700' },

  googleBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#fff', borderRadius: 14, paddingVertical: 14,
    width: '100%',
  },
  googleBtnDisabled: { opacity: 0.6 },
  googleBtnText: { color: '#333', fontSize: 15, fontWeight: '700' },

  footer:      { color: '#374151', fontSize: 11, textAlign: 'center', marginTop: 16, marginBottom: 10 },
  registerRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 4 },
  registerHint: { color: '#8A8E99', fontSize: 14 },
  registerLink: { color: '#DE7E51', fontSize: 14, fontWeight: '700' },
})
