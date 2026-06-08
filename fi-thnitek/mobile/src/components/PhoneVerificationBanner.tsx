import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'

interface PhoneVerificationBannerProps {
  onVerify: () => void
}

/**
 * Shows a banner when the user's phone is not verified.
 * Pressing it navigates to VerifyOTP screen.
 */
export default function PhoneVerificationBanner({ onVerify }: PhoneVerificationBannerProps) {
  return (
    <View style={styles.banner}>
      <View style={styles.iconBadge}>
        <Text style={styles.icon}>📱</Text>
      </View>
      <View style={styles.textBlock}>
        <Text style={styles.title}>Verify your phone</Text>
        <Text style={styles.subtitle}>Required to post trips and book rides</Text>
      </View>
      <TouchableOpacity style={styles.btn} onPress={onVerify} activeOpacity={0.85}>
        <Text style={styles.btnText}>Verify →</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: 'rgba(222,126,81,0.08)',
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.25)',
    borderRadius: 18, padding: 14, marginHorizontal: 16, marginBottom: 12,
  },
  iconBadge: {
    width: 42, height: 42, borderRadius: 14,
    backgroundColor: 'rgba(222,126,81,0.12)',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  icon: { fontSize: 20 },
  textBlock: { flex: 1 },
  title: { color: '#F7F8F8', fontSize: 13, fontWeight: '700', marginBottom: 2 },
  subtitle: { color: '#8A8E99', fontSize: 11 },
  btn: {
    backgroundColor: '#DE7E51', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 9,
    shadowColor: '#DE7E51', shadowOpacity: 0.35, shadowRadius: 10, elevation: 6,
  },
  btnText: { color: '#F7F8F8', fontSize: 12, fontWeight: '700' },
})
