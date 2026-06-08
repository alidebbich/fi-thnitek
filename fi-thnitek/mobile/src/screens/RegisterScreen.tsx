import React, { useState, useRef, useEffect } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, Animated, Easing, StatusBar,
  KeyboardAvoidingView, Platform, Image, ActivityIndicator
} from 'react-native'
import { useAuth } from '../context/AuthContext'
import * as WebBrowser from 'expo-web-browser'
import * as Google from 'expo-auth-session/providers/google'
import { makeRedirectUri } from 'expo-auth-session'
import LogoMark from '../components/LogoMark'

WebBrowser.maybeCompleteAuthSession()

// ─── Google OAuth Client IDs ───────────────────────────────────────────────
const GOOGLE_WEB_CLIENT_ID     = '964036534072-a6sitvc1dq71uh2crhs97dst5lv4thib.apps.googleusercontent.com'
const GOOGLE_ANDROID_CLIENT_ID = 'YOUR_ANDROID_CLIENT_ID_HERE.apps.googleusercontent.com'
const GOOGLE_IOS_CLIENT_ID     = 'YOUR_IOS_CLIENT_ID_HERE.apps.googleusercontent.com'

export default function RegisterScreen({ navigation }: any) {
  const { register, sendOtp, googleLogin } = useAuth()
  const [fullName, setFullName] = useState('')
  const [phone, setPhone]       = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading]           = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  // ── Google Auth via expo-auth-session ──────────────────────────────────────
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
        Alert.alert('Google Sign-Up Failed', 'No access token received from Google.')
      }
    } else if (response?.type === 'error') {
      console.warn('Google auth error response:', response.error)
      Alert.alert('Google Sign-Up Failed', response.error?.message || 'Google authentication was cancelled or failed.')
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
      Alert.alert('Google Sign-Up Failed', err?.message || 'Could not authenticate with Google.')
    } finally {
      setGoogleLoading(false)
    }
  }

  const handleGooglePress = async () => {
    if (!request) {
      Alert.alert('Not Ready', 'Google Sign-In is still loading. Please try again.')
      return
    }
    setGoogleLoading(true)
    try {
      await promptAsync()
    } catch (err) {
      console.warn('promptAsync error:', err)
      Alert.alert('Google Sign-Up Failed', 'An error occurred while opening the browser.')
    } finally {
      setGoogleLoading(false)
    }
  }

  // ── Animations ─────────────────────────────────────────────────────────────
  const fadeAnim  = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(30)).current
  const cardScale = useRef(new Animated.Value(0.96)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.spring(cardScale, { toValue: 1, useNativeDriver: true, tension: 60, friction: 8 }),
    ]).start()
  }, [])

  // ── Register ───────────────────────────────────────────────────────────────
  const handleRegister = async () => {
    const trimmedName  = fullName.trim()
    const trimmedPhone = phone.trim()
    const trimmedEmail = email.trim()
    const trimmedPass  = password.trim()

    if (!trimmedName)  return Alert.alert('Missing Info', 'Please enter your full name.')
    if (!trimmedEmail) return Alert.alert('Missing Info', 'Please enter your email address.')
    if (!trimmedPass)  return Alert.alert('Missing Info', 'Please enter a password.')
    if (trimmedPass.length < 6) return Alert.alert('Weak Password', 'Password must be at least 6 characters.')
    if (!trimmedPhone || trimmedPhone.replace(/\D/g, '').length < 8) {
      return Alert.alert('Invalid Phone', 'Please enter a valid phone number (at least 8 digits).')
    }

    setLoading(true)
    try {
      await register(trimmedName, trimmedEmail, trimmedPass, trimmedPhone)
      const result = await sendOtp(trimmedPhone, trimmedEmail)
      navigation.navigate('VerifyOTP', {
        phone:       trimmedPhone,
        fullName:    trimmedName,
        email:       trimmedEmail,
        channel:     result.channel,
        channelHint: result.channel === 'email'
          ? `Check your email: ${trimmedEmail}`
          : `Check your phone: ${trimmedPhone}`,
      })
    } catch (err: any) {
      const errMsg = err?.response?.data?.message || 'Something went wrong. Please try again.'
      Alert.alert('Registration Failed', errMsg)
    } finally {
      setLoading(false)
    }
  }

  const isAnyLoading = loading || googleLoading
  const canRegister  = !!fullName && !!email && !!password && !!phone && !isAnyLoading

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#18191C" />

      {/* Background glows */}
      <View style={styles.glow1} />
      <View style={styles.glow2} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'center', marginBottom: 16 }}>
            <View style={{ marginRight: 10 }}>
              <LogoMark size={38} backgroundColor="transparent" />
            </View>
            <View>
              <Text style={{ fontSize: 24, fontWeight: '900', color: '#F7F8F8', letterSpacing: -0.5 }}>
                Fi <Text style={{ color: '#DE7E51' }}>Thnitek</Text>
              </Text>
              <Text style={{ fontSize: 10, fontWeight: '600', color: '#8A8E99', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: -2 }}>
                Futuristic Carpooling
              </Text>
            </View>
          </View>
          <Text style={styles.title}>Join the Movement</Text>
          <Text style={styles.subtitle}>Create your account in seconds</Text>
        </Animated.View>

        {/* Card */}
        <Animated.View style={[styles.card, { transform: [{ scale: cardScale }] }]}>

          {/* Full name */}
          <Text style={styles.label}>FULL NAME</Text>
          <View style={styles.inputWrapper}>
            <Text style={styles.inputIcon}>👤</Text>
            <TextInput
              style={styles.input}
              value={fullName}
              onChangeText={setFullName}
              placeholder="e.g. Ali Debbiche"
              placeholderTextColor="#5C6066"
              autoCapitalize="words"
              returnKeyType="next"
              editable={!isAnyLoading}
            />
          </View>

          {/* Email */}
          <Text style={[styles.label, { marginTop: 16 }]}>EMAIL ADDRESS</Text>
          <View style={styles.inputWrapper}>
            <Text style={styles.inputIcon}>✉️</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="name@example.com"
              placeholderTextColor="#5C6066"
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="next"
              editable={!isAnyLoading}
            />
          </View>

          {/* Password */}
          <Text style={[styles.label, { marginTop: 16 }]}>PASSWORD</Text>
          <View style={styles.inputWrapper}>
            <Text style={styles.inputIcon}>🔒</Text>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              value={password}
              onChangeText={setPassword}
              placeholder="Min 6 characters"
              placeholderTextColor="#5C6066"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              returnKeyType="next"
              editable={!isAnyLoading}
            />
            <TouchableOpacity onPress={() => setShowPassword(v => !v)} style={{ paddingLeft: 8 }}>
              <Text style={{ color: '#DE7E51', fontSize: 13, fontWeight: '600' }}>
                {showPassword ? 'Hide' : 'Show'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Phone */}
          <Text style={[styles.label, { marginTop: 16 }]}>PHONE NUMBER</Text>
          <View style={styles.inputWrapper}>
            <Text style={styles.inputIcon}>🇹🇳</Text>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={v => setPhone(v.replace(/[^0-9\s]/g, ''))}
              placeholder="XX XXX XXX"
              placeholderTextColor="#5C6066"
              keyboardType="phone-pad"
              returnKeyType="done"
              onSubmitEditing={handleRegister}
              editable={!isAnyLoading}
            />
          </View>

          {/* Register CTA */}
          <TouchableOpacity
            style={[styles.primaryBtn, !canRegister && styles.primaryBtnDisabled]}
            onPress={handleRegister}
            disabled={!canRegister}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color="#F7F8F8" />
              : <Text style={styles.primaryBtnText}>Create Account →</Text>
            }
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Google Sign-Up */}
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
              {googleLoading ? 'Signing up…' : 'Continue with Google'}
            </Text>
          </TouchableOpacity>

          {/* Login link */}
          <TouchableOpacity onPress={() => navigation.navigate('Login')} activeOpacity={0.7} style={styles.loginRow}>
            <Text style={styles.loginHint}>Already have an account? </Text>
            <Text style={styles.loginLink}>Log In →</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Footer */}
        <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
          <Text style={styles.footerText}>🔒 Your data is encrypted and secure</Text>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#18191C' },

  glow1: {
    position: 'absolute', width: 320, height: 320, borderRadius: 160,
    backgroundColor: '#DE7E51', top: -100, left: -80, opacity: 0.07,
  },
  glow2: {
    position: 'absolute', width: 250, height: 250, borderRadius: 125,
    backgroundColor: '#00f5ff', bottom: 0, right: -60, opacity: 0.05,
  },

  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 40 },
  header: { alignItems: 'center', paddingTop: 72, marginBottom: 32 },

  title:    { fontSize: 26, fontWeight: '900', color: '#F7F8F8', letterSpacing: -0.5, marginBottom: 8 },
  subtitle: { fontSize: 15, color: '#8A8E99', fontWeight: '500' },

  card: {
    backgroundColor: '#222429',
    borderRadius: 32, padding: 26,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.15)',
    shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 30,
    shadowOffset: { width: 0, height: 15 }, elevation: 16,
    marginBottom: 24,
  },

  label: {
    color: '#8A8E99', fontSize: 10, fontWeight: '700',
    letterSpacing: 0.9, marginBottom: 10,
  },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#251F19',
    borderRadius: 18, borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.18)',
    paddingHorizontal: 16, paddingVertical: 16,
    marginBottom: 4,
  },
  inputIcon: { fontSize: 18, marginRight: 12, opacity: 0.7 },
  input:     { flex: 1, color: '#F7F8F8', fontSize: 16, fontWeight: '500' },

  primaryBtn: {
    backgroundColor: '#DE7E51', paddingVertical: 16, borderRadius: 16, alignItems: 'center',
    shadowColor: '#DE7E51', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 6 },
    elevation: 8, marginTop: 20,
  },
  primaryBtnDisabled: { opacity: 0.5 },
  primaryBtnText:     { color: '#F7F8F8', fontSize: 17, fontWeight: '800', letterSpacing: 0.2 },

  divider:     { flexDirection: 'row', alignItems: 'center', marginVertical: 20, gap: 14 },
  dividerLine: { flex: 1, height: 1, backgroundColor: 'rgba(222,126,81,0.1)' },
  dividerText: { color: 'rgba(255,255,255,0.25)', fontSize: 12, fontWeight: '700' },

  googleBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#fff', borderRadius: 16, paddingVertical: 14,
    width: '100%', marginBottom: 20,
  },
  googleBtnDisabled: { opacity: 0.6 },
  googleBtnText:     { color: '#333', fontSize: 15, fontWeight: '700' },

  loginRow:  { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 4 },
  loginHint: { color: '#8A8E99', fontSize: 14 },
  loginLink: { color: '#DE7E51', fontSize: 14, fontWeight: '700' },

  footer:     { alignItems: 'center', paddingTop: 8 },
  footerText: { color: '#4A3E38', fontSize: 12, fontWeight: '500' },
})
