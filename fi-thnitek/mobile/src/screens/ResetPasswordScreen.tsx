import React, { useState, useRef, useEffect } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, Animated, Easing, StatusBar,
  KeyboardAvoidingView, Platform, ActivityIndicator
} from 'react-native'
import api from '../services/api'

const OTP_LENGTH = 4

export default function ResetPasswordScreen({ route, navigation }: any) {
  const { phone, identifier, channel } = route.params ?? {}

  const [otp, setOtp]               = useState(['', '', '', ''])
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword]       = useState(false)
  const [loading, setLoading]                 = useState(false)

  const inputRefs = useRef<(TextInput | null)[]>([])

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
    // Auto-focus first OTP box
    setTimeout(() => inputRefs.current[0]?.focus(), 400)
  }, [])

  const handleChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return
    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)
    if (value !== '' && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handleResetPassword = async () => {
    const code = otp.join('')
    if (code.length !== OTP_LENGTH) return Alert.alert('Invalid Code', 'Please enter the full 4-digit code.')
    if (newPassword.length < 6)     return Alert.alert('Weak Password', 'Password must be at least 6 characters.')
    if (newPassword !== confirmPassword) return Alert.alert('Mismatch', 'Passwords do not match.')

    setLoading(true)
    try {
      await api.post('/api/auth/reset-password', {
        phone_number:  phone,
        otp:           code,
        new_password:  newPassword,
      })
      Alert.alert(
        '✓ Password Reset',
        'Your password has been reset successfully. Please log in with your new password.',
        [{ text: 'Log In', onPress: () => navigation.navigate('Login') }]
      )
    } catch (err: any) {
      const errMsg = err?.response?.data?.message || 'Something went wrong. Please try again.'
      Alert.alert('Error', errMsg)
    } finally {
      setLoading(false)
    }
  }

  const otpComplete   = otp.join('').length === OTP_LENGTH
  const canSubmit     = otpComplete && newPassword.length >= 6 && newPassword === confirmPassword && !loading
  const channelLabel  = channel === 'email'
    ? `Code sent to: ${identifier}`
    : `Code sent to: ${phone}`

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#18191C" />

      <View style={styles.glow1} />
      <View style={styles.glow2} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.7}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <View style={styles.iconBadge}>
            <Text style={styles.iconBadgeText}>🔑</Text>
          </View>
          <Text style={styles.title}>Reset Password</Text>
          <Text style={styles.subtitle}>{channelLabel}</Text>
        </Animated.View>

        {/* Card */}
        <Animated.View style={[styles.card, { transform: [{ scale: cardScale }] }]}>

          {/* OTP Row */}
          <Text style={styles.label}>4-DIGIT VERIFICATION CODE</Text>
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

          {/* New Password */}
          <Text style={[styles.label, { marginTop: 24 }]}>NEW PASSWORD</Text>
          <View style={styles.inputWrapper}>
            <Text style={styles.inputIcon}>🔒</Text>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Min 6 characters"
              placeholderTextColor="#6B5E56"
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry={!showPassword}
              returnKeyType="next"
              editable={!loading}
            />
            <TouchableOpacity onPress={() => setShowPassword(v => !v)} style={{ paddingLeft: 8 }}>
              <Text style={{ color: '#DE7E51', fontSize: 13, fontWeight: '600' }}>
                {showPassword ? 'Hide' : 'Show'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Confirm Password */}
          <Text style={[styles.label, { marginTop: 16 }]}>CONFIRM PASSWORD</Text>
          <View style={[
            styles.inputWrapper,
            confirmPassword.length > 0 && newPassword !== confirmPassword ? styles.inputWrapperError : null,
          ]}>
            <Text style={styles.inputIcon}>✅</Text>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Re-enter password"
              placeholderTextColor="#6B5E56"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showPassword}
              returnKeyType="done"
              onSubmitEditing={handleResetPassword}
              editable={!loading}
            />
          </View>
          {confirmPassword.length > 0 && newPassword !== confirmPassword && (
            <Text style={styles.errorText}>Passwords do not match</Text>
          )}

          {/* CTA */}
          <TouchableOpacity
            style={[styles.btn, !canSubmit && styles.btnDisabled]}
            onPress={handleResetPassword}
            disabled={!canSubmit}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color="#F7F8F8" />
              : <Text style={styles.btnText}>Reset Password →</Text>
            }
          </TouchableOpacity>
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
    backgroundColor: '#DE7E51', bottom: 0, right: -60, opacity: 0.05,
  },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 40 },
  header: { alignItems: 'center', paddingTop: 60, marginBottom: 32 },
  backBtn:  { alignSelf: 'flex-start', padding: 10, marginBottom: 10 },
  backText: { color: '#DE7E51', fontSize: 16, fontWeight: '600' },
  iconBadge: {
    width: 72, height: 72, borderRadius: 24,
    backgroundColor: 'rgba(222,126,81,0.12)',
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.25)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 18,
    shadowColor: '#DE7E51', shadowOpacity: 0.3, shadowRadius: 20, shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  iconBadgeText: { fontSize: 32 },
  title:    { fontSize: 26, fontWeight: '900', color: '#F7F8F8', letterSpacing: -0.5, marginBottom: 8 },
  subtitle: { fontSize: 13, color: '#8A8E99', fontWeight: '500', textAlign: 'center' },
  card: {
    backgroundColor: '#222429', borderRadius: 32, padding: 26,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.15)',
    shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 30,
    shadowOffset: { width: 0, height: 15 }, elevation: 16,
    marginBottom: 24,
  },
  label: { color: '#8A8E99', fontSize: 10, fontWeight: '700', letterSpacing: 0.9, marginBottom: 10 },

  otpRow:  { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, marginBottom: 4 },
  otpInput: {
    width: 64, height: 72,
    backgroundColor: '#251F19', borderRadius: 18,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.18)',
    color: '#F7F8F8', fontSize: 28, fontWeight: '700', textAlign: 'center',
  },
  otpInputFilled: {
    borderColor: '#DE7E51', backgroundColor: 'rgba(222,126,81,0.1)',
    shadowColor: '#DE7E51', shadowOpacity: 0.25, shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 }, elevation: 4,
  },

  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#251F19',
    borderRadius: 18, borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.18)',
    paddingHorizontal: 16, paddingVertical: 16,
    marginBottom: 4,
  },
  inputWrapperError: {
    borderColor: '#ef4444',
  },
  inputIcon:  { fontSize: 18, marginRight: 12, opacity: 0.7 },
  input:      { flex: 1, color: '#F7F8F8', fontSize: 16, fontWeight: '500' },
  errorText:  { color: '#ef4444', fontSize: 12, marginBottom: 8, marginLeft: 4 },

  btn: {
    backgroundColor: '#DE7E51', borderRadius: 20, paddingVertical: 20,
    alignItems: 'center', marginTop: 28,
    shadowColor: '#DE7E51', shadowOpacity: 0.45, shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 }, elevation: 12,
  },
  btnDisabled: { opacity: 0.55 },
  btnText:     { color: '#F7F8F8', fontSize: 17, fontWeight: '800', letterSpacing: 0.3 },
})
