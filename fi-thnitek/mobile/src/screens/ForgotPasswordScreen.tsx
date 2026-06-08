import React, { useState, useRef, useEffect } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, Animated, Easing, StatusBar,
  KeyboardAvoidingView, Platform, ActivityIndicator
} from 'react-native'
import api from '../services/api'

export default function ForgotPasswordScreen({ navigation }: any) {
  const [identifier, setIdentifier] = useState('')
  const [loading, setLoading]       = useState(false)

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

  const handleSendResetCode = async () => {
    const trimmedId = identifier.trim()
    if (!trimmedId) return Alert.alert('Missing Info', 'Please enter your email or phone number.')

    const isEmail = trimmedId.includes('@')
    const payload = isEmail ? { email: trimmedId } : { phone_number: trimmedId }

    setLoading(true)
    try {
      const res = await api.post('/api/auth/forgot-password', payload)
      const targetPhone = res.data.phone_number

      const channelHint = res.data.channel === 'email'
        ? `We sent a reset code to: ${trimmedId}`
        : `We sent a reset code to: ${targetPhone}`

      Alert.alert('Code Sent ✓', channelHint, [{ text: 'OK' }])

      navigation.navigate('ResetPassword', {
        phone:      targetPhone,
        identifier: trimmedId,
        channel:    res.data.channel,
      })
    } catch (err: any) {
      const errMsg = err?.response?.data?.message || 'Something went wrong. Please try again.'
      Alert.alert('Error', errMsg)
    } finally {
      setLoading(false)
    }
  }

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
            <Text style={styles.iconBadgeText}>🔐</Text>
          </View>
          <Text style={styles.title}>Forgot Password?</Text>
          <Text style={styles.subtitle}>Enter your email or phone number{'\n'}and we'll send you a reset code</Text>
        </Animated.View>

        {/* Card */}
        <Animated.View style={[styles.card, { transform: [{ scale: cardScale }] }]}>

          <Text style={styles.label}>EMAIL OR PHONE NUMBER</Text>
          <View style={styles.inputWrapper}>
            <Text style={styles.inputIcon}>📱</Text>
            <TextInput
              style={styles.input}
              placeholder="you@example.com  or  +216XXXXXXXX"
              placeholderTextColor="#6B5E56"
              value={identifier}
              onChangeText={setIdentifier}
              autoCapitalize="none"
              keyboardType="email-address"
              returnKeyType="done"
              onSubmitEditing={handleSendResetCode}
              editable={!loading}
            />
          </View>
          <Text style={styles.hint}>
            We'll send a 4-digit code via SMS or email depending on your account.
          </Text>

          {/* CTA */}
          <TouchableOpacity
            style={[styles.btn, (loading || !identifier.trim()) && styles.btnDisabled]}
            onPress={handleSendResetCode}
            disabled={loading || !identifier.trim()}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color="#F7F8F8" />
              : <Text style={styles.btnText}>Send Reset Code →</Text>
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
  backBtn:     { alignSelf: 'flex-start', padding: 10, marginBottom: 10 },
  backText:    { color: '#DE7E51', fontSize: 16, fontWeight: '600' },
  iconBadge: {
    width: 72, height: 72, borderRadius: 24,
    backgroundColor: 'rgba(222,126,81,0.12)',
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.25)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 18,
    shadowColor: '#DE7E51', shadowOpacity: 0.3, shadowRadius: 20, shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  iconBadgeText: { fontSize: 32 },
  title:    { fontSize: 26, fontWeight: '900', color: '#F7F8F8', letterSpacing: -0.5, marginBottom: 10 },
  subtitle: { fontSize: 14, color: '#8A8E99', fontWeight: '500', textAlign: 'center', lineHeight: 20 },
  card: {
    backgroundColor: '#222429', borderRadius: 32, padding: 26,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.15)',
    shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 30,
    shadowOffset: { width: 0, height: 15 }, elevation: 16,
    marginBottom: 24,
  },
  label: { color: '#8A8E99', fontSize: 10, fontWeight: '700', letterSpacing: 0.9, marginBottom: 10 },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#251F19',
    borderRadius: 18, borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.18)',
    paddingHorizontal: 16, paddingVertical: 16,
    marginBottom: 10,
  },
  inputIcon: { fontSize: 18, marginRight: 12, opacity: 0.7 },
  input:     { flex: 1, color: '#F7F8F8', fontSize: 16, fontWeight: '500' },
  hint: {
    color: '#6B5E56', fontSize: 12, lineHeight: 18,
    marginBottom: 20, textAlign: 'center',
  },
  btn: {
    backgroundColor: '#DE7E51', borderRadius: 20, paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#DE7E51', shadowOpacity: 0.45, shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 }, elevation: 12,
  },
  btnDisabled: { opacity: 0.55 },
  btnText:     { color: '#F7F8F8', fontSize: 17, fontWeight: '800', letterSpacing: 0.3 },
})
