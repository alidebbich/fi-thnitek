import React, { useState, useRef, useEffect } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, Animated, Easing
} from 'react-native'
import api from '../services/api'

export default function TripDetailScreen({ route, navigation }: any) {
  const { trip } = route.params
  const [loading, setLoading] = useState(false)
  const [booked, setBooked] = useState(false)
  const [seats, setSeats] = useState(1)
  const [payMethod, setPayMethod] = useState<'cash' | 'd17'>('cash')

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(30)).current
  const successScale = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start()
  }, [])

  const prefs = typeof trip.preferences === 'string'
    ? JSON.parse(trip.preferences)
    : trip.preferences ?? {}

  const dep = new Date(trip.departure_time)
  const price = trip.segment_price ?? trip.price_per_seat ?? 0
  const seatsLeft = trip.seats_remaining ?? trip.available_seats ?? 0

  const bookTrip = async () => {
    setLoading(true)
    try {
      await api.post('/api/bookings', {
        trip_id: trip.id,
        segment_id: trip.segment_id,
        seats_booked: seats,
        payment_method: payMethod,
        booking_type: 'one_off',
      })
      setBooked(true)
      Animated.spring(successScale, { toValue: 1, useNativeDriver: true, tension: 50, friction: 6 }).start()
    } catch (err: any) {
      Alert.alert('❌ Error', err.response?.data?.message || 'Could not book this trip.')
    }
    setLoading(false)
  }

  return (
    <View style={styles.root}>
      {/* Back button */}
      <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()} activeOpacity={0.8}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

          {/* ── ROUTE CARD ── */}
          <View style={styles.routeCard}>
            <View style={styles.routeGlow} />
            <Text style={styles.routeLabel}>ROUTE</Text>
            <Text style={styles.routeText}>
              {trip.from_city} <Text style={styles.routeArrow}>→</Text> {trip.to_city}
            </Text>
            <Text style={styles.routeDate}>
              {dep.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </Text>

            {/* Info chips */}
            <View style={styles.infoGrid}>
              {[
                { icon: '🕐', label: 'Time', value: dep.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }) },
                { icon: '📍', label: 'Meet', value: trip.meeting_point || 'TBD' },
                { icon: '💺', label: 'Seats left', value: String(seatsLeft) },
                { icon: '💰', label: 'Per seat', value: `${price} TND` },
              ].map(item => (
                <View key={item.label} style={styles.infoChip}>
                  <Text style={styles.infoChipIcon}>{item.icon}</Text>
                  <Text style={styles.infoChipLabel}>{item.label}</Text>
                  <Text style={styles.infoChipValue}>{item.value}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* ── DRIVER CARD ── */}
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>DRIVER</Text>
            <View style={styles.driverRow}>
              <View style={styles.driverAvatar}>
                <Text style={styles.driverAvatarText}>{trip.driver_name?.[0]?.toUpperCase() ?? '?'}</Text>
              </View>
              <View style={styles.driverInfo}>
                <Text style={styles.driverName}>{trip.driver_name}</Text>
                <View style={styles.driverBadges}>
                  <View style={styles.trustBadge}>
                    <Text style={styles.trustText}>★ {trip.trust_score}/100</Text>
                  </View>
                  {trip.cin_status === 'verified' && (
                    <View style={styles.verifiedBadge}>
                      <Text style={styles.verifiedText}>✓ ID Verified</Text>
                    </View>
                  )}
                </View>
              </View>
            </View>
          </View>

          {/* ── PREFERENCES CARD ── */}
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>PREFERENCES</Text>
            <View style={styles.prefRow}>
              {[
                { label: prefs.smoking ? '🚬 Smoking' : '🚭 No smoking', active: !prefs.smoking },
                { label: prefs.music ? '🎵 Music' : '🔇 No music', active: prefs.music },
                { label: prefs.women_only ? '👩 Women only' : '👥 Mixed', active: prefs.women_only },
              ].map((p, i) => (
                <View key={i} style={[styles.prefChip, p.active && styles.prefChipActive]}>
                  <Text style={[styles.prefText, p.active && styles.prefTextActive]}>{p.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* ── BOOKING CARD ── */}
          <View style={styles.bookingCard}>
            <Text style={styles.sectionLabel}>BOOK THIS RIDE</Text>

            {/* Seats selector */}
            <Text style={styles.bookingFieldLabel}>Seats</Text>
            <View style={styles.counterRow}>
              <TouchableOpacity style={styles.counterBtn} onPress={() => setSeats(s => Math.max(1, s - 1))} activeOpacity={0.8}>
                <Text style={styles.counterSym}>−</Text>
              </TouchableOpacity>
              <View style={styles.counterDisplay}>
                <Text style={styles.counterValue}>{seats}</Text>
              </View>
              <TouchableOpacity style={styles.counterBtn} onPress={() => setSeats(s => Math.min(seatsLeft, s + 1))} activeOpacity={0.8}>
                <Text style={styles.counterSym}>+</Text>
              </TouchableOpacity>
            </View>

            {/* Payment method */}
            <Text style={styles.bookingFieldLabel}>Payment</Text>
            <View style={styles.payRow}>
              {(['cash', 'd17'] as const).map(m => (
                <TouchableOpacity
                  key={m}
                  style={[styles.payOption, payMethod === m && styles.payOptionActive]}
                  onPress={() => setPayMethod(m)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.payOptionText}>{m === 'cash' ? '💵 Cash' : '📱 D17'}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Price summary */}
            <View style={styles.priceSummary}>
              <Text style={styles.priceSummaryLabel}>{seats} seat{seats > 1 ? 's' : ''} × {price} TND</Text>
              <Text style={styles.priceSummaryTotal}>{(seats * price).toFixed(3)} TND</Text>
            </View>

            {/* Book / Success */}
            {booked ? (
              <Animated.View style={[styles.successBox, { transform: [{ scale: successScale }] }]}>
                <Text style={styles.successEmoji}>🎉</Text>
                <Text style={styles.successTitle}>Booking Requested!</Text>
                <Text style={styles.successSubtitle}>Waiting for driver approval.</Text>
                <TouchableOpacity style={styles.successBtn} onPress={() => navigation.navigate('MyBookings')} activeOpacity={0.8}>
                  <Text style={styles.successBtnText}>View My Bookings</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.successBtn, { marginTop: 10, borderColor: 'rgba(222,126,81,0.3)', backgroundColor: 'rgba(222,126,81,0.1)' }]}
                  onPress={() => navigation.navigate('Chat', { trip })}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.successBtnText, { color: '#DE7E51' }]}>💬 Message Driver</Text>
                </TouchableOpacity>
              </Animated.View>
            ) : (
              <TouchableOpacity
                style={[styles.bookBtn, (loading || seatsLeft === 0) && styles.bookBtnDisabled]}
                onPress={bookTrip}
                disabled={loading || seatsLeft === 0}
                activeOpacity={0.85}
              >
                {loading
                  ? <ActivityIndicator color="#F7F8F8" />
                  : <Text style={styles.bookBtnText}>
                      {seatsLeft === 0 ? '❌ No Seats Left' : '🚗  Book This Ride'}
                    </Text>
                }
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#18191C' },
  back: {
    paddingTop: 58, paddingBottom: 12, paddingHorizontal: 20,
    backgroundColor: '#222429',
  },
  backText: { color: '#DE7E51', fontSize: 16, fontWeight: '700' },
  content: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 100, gap: 16 },

  // Route card
  routeCard: {
    backgroundColor: '#222429', borderRadius: 28, padding: 24,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.18)', overflow: 'hidden',
  },
  routeGlow: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    backgroundColor: '#DE7E51', top: -60, right: -40, opacity: 0.06,
  },
  routeLabel: {
    color: '#DE7E51', fontSize: 10, fontWeight: '700',
    letterSpacing: 0.9, marginBottom: 10,
  },
  routeText: { color: '#F7F8F8', fontSize: 26, fontWeight: '900', letterSpacing: 0.1, marginBottom: 6 },
  routeArrow: { color: '#DE7E51' },
  routeDate: { color: '#8A8E99', fontSize: 14, marginBottom: 20 },
  infoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  infoChip: {
    flex: 1, minWidth: '44%',
    backgroundColor: 'rgba(15,12,10,0.6)',
    borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.1)',
    alignItems: 'flex-start',
  },
  infoChipIcon: { fontSize: 18, marginBottom: 6 },
  infoChipLabel: { color: '#8A8E99', fontSize: 9, fontWeight: '700', letterSpacing: 0.7, marginBottom: 4 },
  infoChipValue: { color: '#F7F8F8', fontSize: 14, fontWeight: '700' },

  // Generic card
  card: {
    backgroundColor: '#222429', borderRadius: 24, padding: 22,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.12)',
  },
  sectionLabel: {
    color: '#DE7E51', fontSize: 10, fontWeight: '700',
    letterSpacing: 0.9, marginBottom: 16,
  },

  // Driver
  driverRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  driverAvatar: {
    width: 58, height: 58, borderRadius: 20,
    backgroundColor: 'rgba(222,126,81,0.15)',
    borderWidth: 2, borderColor: 'rgba(222,126,81,0.3)',
    alignItems: 'center', justifyContent: 'center',
  },
  driverAvatarText: { color: '#DE7E51', fontSize: 24, fontWeight: '900' },
  driverInfo: { flex: 1 },
  driverName: { color: '#F7F8F8', fontSize: 18, fontWeight: '700', marginBottom: 8 },
  driverBadges: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  trustBadge: {
    backgroundColor: 'rgba(222,126,81,0.12)',
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.25)',
    borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5,
  },
  trustText: { color: '#DE7E51', fontSize: 11, fontWeight: '700' },
  verifiedBadge: {
    backgroundColor: 'rgba(34,197,94,0.12)',
    borderWidth: 1, borderColor: 'rgba(34,197,94,0.25)',
    borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5,
  },
  verifiedText: { color: '#22c55e', fontSize: 11, fontWeight: '700' },

  // Preferences
  prefRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  prefChip: {
    backgroundColor: 'rgba(15,12,10,0.6)',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 9,
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.1)',
  },
  prefChipActive: {
    backgroundColor: 'rgba(222,126,81,0.1)',
    borderColor: 'rgba(222,126,81,0.3)',
  },
  prefText: { color: '#8A8E99', fontSize: 13, fontWeight: '500' },
  prefTextActive: { color: '#F7F8F8' },

  // Booking
  bookingCard: {
    backgroundColor: '#222429', borderRadius: 28, padding: 24,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.2)',
    shadowColor: '#DE7E51', shadowOpacity: 0.1, shadowRadius: 20, shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  bookingFieldLabel: {
    color: '#8A8E99', fontSize: 10, fontWeight: '700',
    letterSpacing: 0.9, marginBottom: 10,
  },
  counterRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 22 },
  counterBtn: {
    width: 52, height: 52, borderRadius: 16, backgroundColor: '#251F19',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.2)',
  },
  counterSym: { color: '#DE7E51', fontSize: 26, fontWeight: '700' },
  counterDisplay: {
    flex: 1, height: 52, borderRadius: 16, backgroundColor: '#251F19',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.2)',
  },
  counterValue: { color: '#DE7E51', fontSize: 20, fontWeight: '900' },
  payRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  payOption: {
    flex: 1, paddingVertical: 14, borderRadius: 16,
    backgroundColor: 'rgba(15,12,10,0.6)',
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.15)',
    alignItems: 'center',
  },
  payOptionActive: {
    backgroundColor: 'rgba(222,126,81,0.12)',
    borderColor: 'rgba(222,126,81,0.4)',
  },
  payOptionText: { color: '#F7F8F8', fontSize: 14, fontWeight: '600' },
  priceSummary: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: 'rgba(222,126,81,0.06)',
    borderRadius: 18, padding: 18, marginBottom: 20,
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.15)',
  },
  priceSummaryLabel: { color: '#8A8E99', fontSize: 13 },
  priceSummaryTotal: { color: '#F2D8A7', fontSize: 22, fontWeight: '900' },
  bookBtn: {
    borderRadius: 20, backgroundColor: '#DE7E51', paddingVertical: 20,
    alignItems: 'center',
    shadowColor: '#DE7E51', shadowOpacity: 0.45, shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 }, elevation: 10,
  },
  bookBtnDisabled: { opacity: 0.55, shadowOpacity: 0 },
  bookBtnText: { color: '#F7F8F8', fontSize: 17, fontWeight: '800', letterSpacing: 0.3 },

  // Success
  successBox: {
    backgroundColor: 'rgba(34,197,94,0.08)',
    borderRadius: 20, padding: 24, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(34,197,94,0.25)',
  },
  successEmoji: { fontSize: 44, marginBottom: 10 },
  successTitle: { color: '#22c55e', fontSize: 20, fontWeight: '800', marginBottom: 6 },
  successSubtitle: { color: '#8A8E99', fontSize: 14, marginBottom: 20 },
  successBtn: {
    backgroundColor: 'rgba(34,197,94,0.15)',
    borderWidth: 1, borderColor: 'rgba(34,197,94,0.3)',
    borderRadius: 14, paddingHorizontal: 24, paddingVertical: 12,
  },
  successBtnText: { color: '#22c55e', fontSize: 14, fontWeight: '700' },
})
