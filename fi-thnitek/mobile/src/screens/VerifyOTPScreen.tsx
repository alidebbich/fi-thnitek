import React, { useState, useRef, useEffect } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Animated, Easing, StatusBar, Alert
} from 'react-native'
import { useAuth } from '../context/AuthContext'

const OTP_LENGTH = 6

export default function VerifyOTPScreen({ route, navigation }: any) {
  const { phone, fullName, email, channel, channelHint } = route.params ?? {}
  const { login } = useAuth()

  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [timer, setTimer] = useState(60)
  const [canResend, setCanResend] = useState(false)
  const [success, setSuccess] = useState(false)
  const [currentChannel, setCurrentChannel] = useState<string>(channel ?? 'sms')

  const inputRefs = useRef<(TextInput | null)[]>([])

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(30)).current
  const successScale = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start()
  }, [])

  // Countdown timer
  useEffect(() => {
    if (timer <= 0) { setCanResend(true); return }
    const id = setTimeout(() => setTimer(t => t - 1), 1000)
    return () => clearTimeout(id)
  }, [timer])

  const { sendOtp } = useAuth()

  const handleResend = async () => {
    if (!canResend) return
    setCanResend(false)
    setTimer(60)
    setOtp(['', '', '', ''])
    try {
      const result = await sendOtp(phone, email)
      setCurrentChannel(result.channel)
      if (result.channel === 'email') {
        Alert.alert('Code Resent 📧', `Check your email: ${email}`)
      } else {
        Alert.alert('Code Resent 📱', `Check your phone: ${phone}`)
      }
    } catch {
      Alert.alert('Error', 'Failed to resend code. Please try again.')
    }
  }

  const handleChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return
    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)
    if (value !== '' && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus()
    }
    // Auto-submit
    if (value !== '' && newOtp.every(d => d !== '')) {
      submitOtp(newOtp.join(''))
    }
  }

  const handleKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const submitOtp = async (code: string) => {
    if (loading) return
    setLoading(true)
    try {
      await login(phone, code, fullName)
      setSuccess(true)
      Animated.spring(successScale, { toValue: 1, useNativeDriver: true, tension: 60, friction: 8 }).start()
    } catch (err: any) {
      Alert.alert('Invalid Code', err?.response?.data?.message || 'The code you entered is incorrect.')
      setOtp(['', '', '', ''])
      setLoading(false)
      setTimeout(() => inputRefs.current[0]?.focus(), 100)
    }
  }

  const handleVerify = () => {
    const code = otp.join('')
    if (code.length !== OTP_LENGTH) return Alert.alert('Incomplete', 'Please enter all 6 digits.')
    submitOtp(code)
  }

  if (success) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="light-content" backgroundColor="#18191C" />
        <View style={styles.successContainer}>
          <Animated.View style={[styles.successCircle, { transform: [{ scale: successScale }] }]}>
            <Text style={styles.successIcon}>✓</Text>
          </Animated.View>
          <Text style={styles.successTitle}>Verified!</Text>
          <Text style={styles.successSubtitle}>Welcome to Fi Thnitek, {fullName?.split(' ')[0]} 👋</Text>
        </View>
      </View>
    )
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#18191C" />
      <View style={styles.glow1} />
      <View style={styles.glow2} />

      <Animated.View style={[styles.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        {/* Back */}
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.7}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        {/* Icon */}
        <View style={styles.iconBadge}>
          <Text style={styles.iconText}>{currentChannel === 'email' ? '📧' : '📱'}</Text>
        </View>

        <Text style={styles.title}>{currentChannel === 'email' ? 'Check Your Email' : 'Verify Your Number'}</Text>
        <Text style={styles.subtitle}>
          {currentChannel === 'email'
            ? `We sent a 6-digit code to\n`
            : `We sent a 6-digit code to\n`}
          <Text style={styles.phoneHighlight}>
            {currentChannel === 'email' ? (email ?? '') : phone}
          </Text>
        </Text>

        {/* OTP Inputs */}
        <View style={styles.otpRow}>
          {otp.map((digit, i) => (
            <TextInput
              key={i}
              ref={el => { inputRefs.current[i] = el }}
              style={[styles.otpInput, digit ? styles.otpInputFilled : null]}
              value={digit}
              onChangeText={v => handleChange(i, v)}
              onKeyPress={({ nativeEvent }) => handleKeyPress(i, nativeEvent.key)}
              keyboardType="numeric"
              maxLength={1}
              selectTextOnFocus
              editable={!loading}
            />
          ))}
        </View>

        {/* Verify Button */}
        <TouchableOpacity
          style={[styles.btn, (loading || otp.join('').length !== OTP_LENGTH) && styles.btnDisabled]}
          onPress={handleVerify}
          disabled={loading || otp.join('').length !== OTP_LENGTH}
          activeOpacity={0.85}
        >
          <Text style={styles.btnText}>
            {loading ? 'Verifying…' : 'Verify Now'}
          </Text>
        </TouchableOpacity>

        {/* Resend */}
        <View style={styles.resendRow}>
          <Text style={styles.resendHint}>Didn't receive the code? </Text>
          {canResend ? (
            <TouchableOpacity onPress={handleResend} activeOpacity={0.7}>
              <Text style={styles.resendLink}>
                {currentChannel === 'email' ? 'Resend Email' : 'Resend SMS'}
              </Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.timerText}>
              Resend in 0:{String(timer).padStart(2, '0')}
            </Text>
          )}
        </View>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#18191C' },
  glow1: {
    position: 'absolute', width: 300, height: 300, borderRadius: 150,
    backgroundColor: '#00f5ff', top: -80, right: -80, opacity: 0.06,
  },
  glow2: {
    position: 'absolute', width: 250, height: 250, borderRadius: 125,
    backgroundColor: '#DE7E51', bottom: 0, left: -60, opacity: 0.07,
  },

  container: {
    flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28,
  },

  backBtn: {
    position: 'absolute', top: 56, left: 24,
    paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 14, backgroundColor: 'rgba(222,126,81,0.08)',
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.2)',
  },
  backText: { color: '#DE7E51', fontSize: 14, fontWeight: '700' },

  iconBadge: {
    width: 80, height: 80, borderRadius: 28,
    backgroundColor: 'rgba(0,245,255,0.08)',
    borderWidth: 1.5, borderColor: 'rgba(0,245,255,0.2)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 24,
    shadowColor: '#00f5ff', shadowOpacity: 0.25, shadowRadius: 20, shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  iconText: { fontSize: 36 },

  title: { fontSize: 26, fontWeight: '900', color: '#F7F8F8', letterSpacing: -0.5, marginBottom: 12, textAlign: 'center' },
  subtitle: { fontSize: 14, color: '#8A8E99', textAlign: 'center', lineHeight: 22, marginBottom: 36 },
  phoneHighlight: { color: '#00f5ff', fontWeight: '700', letterSpacing: 0.5 },

  otpRow: { flexDirection: 'row', gap: 8, marginBottom: 32 },
  otpInput: {
    width: 46, height: 60, borderRadius: 16,
    backgroundColor: '#222429',
    borderWidth: 2, borderColor: 'rgba(222,126,81,0.2)',
    color: '#F7F8F8', fontSize: 24, fontWeight: '900',
    textAlign: 'center',
  },
  otpInputFilled: {
    borderColor: '#00f5ff',
    backgroundColor: 'rgba(0,245,255,0.05)',
    shadowColor: '#00f5ff', shadowOpacity: 0.2, shadowRadius: 10, shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },

  btn: {
    width: '100%', backgroundColor: '#DE7E51', borderRadius: 20, paddingVertical: 20,
    alignItems: 'center', marginBottom: 24,
    shadowColor: '#DE7E51', shadowOpacity: 0.45, shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 }, elevation: 12,
  },
  btnDisabled: { opacity: 0.4 },
  btnText: { color: '#F7F8F8', fontSize: 17, fontWeight: '800', letterSpacing: 0.3 },

  resendRow: { flexDirection: 'row', alignItems: 'center' },
  resendHint: { color: '#8A8E99', fontSize: 14 },
  resendLink: { color: '#00f5ff', fontSize: 14, fontWeight: '700' },
  timerText: { color: 'rgba(255,255,255,0.3)', fontSize: 14, fontFamily: 'monospace' },

  // Success state
  successContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  successCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: '#22c55e',
    alignItems: 'center', justifyContent: 'center', marginBottom: 28,
    shadowColor: '#22c55e', shadowOpacity: 0.5, shadowRadius: 30, shadowOffset: { width: 0, height: 10 },
    elevation: 14,
  },
  successIcon: { color: '#fff', fontSize: 44, fontWeight: '900' },
  successTitle: { fontSize: 32, fontWeight: '900', color: '#F7F8F8', marginBottom: 12 },
  successSubtitle: { fontSize: 16, color: '#8A8E99', textAlign: 'center' },
})
