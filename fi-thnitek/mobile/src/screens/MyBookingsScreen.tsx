import React, { useEffect, useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView,
  ActivityIndicator, RefreshControl, TouchableOpacity
} from 'react-native'
import api from '../services/api'
import { useNavigation } from '@react-navigation/native'

const STATUS_CONFIG: Record<string, { bg: string; color: string; label: string; emoji: string }> = {
  pending:   { bg: 'rgba(245,158,11,0.12)',  color: '#F59E0B', label: 'Pending',   emoji: '⏳' },
  confirmed: { bg: 'rgba(34,197,94,0.12)',   color: '#22c55e', label: 'Confirmed', emoji: '✅' },
  cancelled: { bg: 'rgba(222,126,81,0.12)',   color: '#DE7E51', label: 'Cancelled', emoji: '❌' },
  completed: { bg: 'rgba(212,165,116,0.12)', color: '#F2D8A7', label: 'Completed', emoji: '🏁' },
}

export default function MyBookingsScreen() {
  const [bookings, setBookings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const navigation = useNavigation<any>()

  const fetchBookings = async () => {
    try {
      const res = await api.get('/api/bookings/my')
      setBookings(res.data.bookings || [])
    } catch {
      // noop
    }
    setLoading(false)
    setRefreshing(false)
  }

  useEffect(() => { fetchBookings() }, [])

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#DE7E51" />
        <Text style={styles.loadingText}>Loading bookings…</Text>
      </View>
    )
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchBookings() }} tintColor="#DE7E51" />}
    >
      {/* Header */}
      <View style={styles.heroSection}>
        <View style={styles.heroAccent} />
        <Text style={styles.logo}>Fi Thnitek</Text>
        <Text style={styles.heroTitle}>My Bookings</Text>
        <Text style={styles.heroSubtitle}>Track your trips and chat with drivers.</Text>
      </View>

      {/* Empty state */}
      {bookings.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>📋</Text>
          <Text style={styles.emptyTitle}>No bookings yet</Text>
          <Text style={styles.emptySubtitle}>Search for a trip and book your first ride!</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {bookings.map((b: any) => {
            const status = STATUS_CONFIG[b.status] || { bg: 'rgba(222,126,81,0.1)', color: '#DE7E51', label: b.status, emoji: '•' }
            const dep = new Date(b.departure_time)

            return (
              <View key={b.id} style={styles.card}>
                {/* Top row */}
                <View style={styles.cardHeader}>
                  <View style={styles.routeRow}>
                    <Text style={styles.routeText}>{b.from_city}</Text>
                    <Text style={styles.routeArrow}>→</Text>
                    <Text style={styles.routeText}>{b.to_city}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: status.bg, borderColor: status.color + '40' }]}>
                    <Text style={[styles.statusText, { color: status.color }]}>{status.emoji} {status.label}</Text>
                  </View>
                </View>

                {/* Info grid */}
                <View style={styles.infoGrid}>
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>DATE</Text>
                    <Text style={styles.infoValue}>{dep.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</Text>
                  </View>
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>TIME</Text>
                    <Text style={styles.infoValue}>{dep.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}</Text>
                  </View>
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>DRIVER</Text>
                    <Text style={styles.infoValue}>{b.driver_name || '—'}</Text>
                  </View>
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>SEATS</Text>
                    <Text style={styles.infoValue}>{b.seats_booked || 1}</Text>
                  </View>
                </View>

                {/* Meeting point */}
                {b.meeting_point ? (
                  <View style={styles.meetingRow}>
                    <Text style={styles.meetingIcon}>📍</Text>
                    <Text style={styles.meetingText}>{b.meeting_point}</Text>
                  </View>
                ) : null}

                {/* Bottom row */}
                <View style={styles.cardFooter}>
                  <View>
                    <Text style={styles.priceLabel}>Total paid</Text>
                    <Text style={styles.priceValue}>{b.price} <Text style={styles.priceCurrency}>TND</Text></Text>
                  </View>
                  <TouchableOpacity
                    style={styles.chatBtn}
                    onPress={() => navigation.navigate('Chat', { booking_id: b.id, driver_name: b.driver_name })}
                  >
                    <Text style={styles.chatBtnIcon}>💬</Text>
                    <Text style={styles.chatBtnText}>Chat with Driver</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )
          })}
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#18191C' },
  content: { paddingBottom: 120 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, backgroundColor: '#18191C' },
  loadingText: { color: '#8A8E99', fontSize: 14, marginTop: 8 },

  // Hero
  heroSection: {
    padding: 24, paddingTop: 58,
    backgroundColor: '#222429',
    borderBottomWidth: 1, borderBottomColor: 'rgba(222,126,81,0.1)',
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
    overflow: 'hidden', marginBottom: 8,
  },
  heroAccent: {
    position: 'absolute', width: 260, height: 260, borderRadius: 130,
    backgroundColor: '#DE7E51', top: -80, right: -70, opacity: 0.06,
  },
  logo: { fontSize: 32, fontWeight: '900', color: '#F7F8F8', letterSpacing: 0.3, marginBottom: 10 },
  heroTitle: { fontSize: 22, color: '#DE7E51', fontWeight: '800', marginBottom: 6 },
  heroSubtitle: { fontSize: 14, color: '#8A8E99', lineHeight: 20 },

  // Empty
  emptyContainer: { alignItems: 'center', marginTop: 80, gap: 10 },
  emptyEmoji: { fontSize: 64, marginBottom: 8 },
  emptyTitle: { color: '#F7F8F8', fontSize: 22, fontWeight: '800' },
  emptySubtitle: { color: '#8A8E99', fontSize: 14, textAlign: 'center', paddingHorizontal: 40 },

  // List
  list: { paddingHorizontal: 16, paddingTop: 16, gap: 16 },

  // Card
  card: {
    backgroundColor: '#222429',
    borderRadius: 28, padding: 22,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.12)',
    shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 16, shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  cardHeader: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 8,
  },
  routeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  routeText: { color: '#F7F8F8', fontSize: 17, fontWeight: '800', letterSpacing: 0.1 },
  routeArrow: { color: '#DE7E51', fontSize: 16, fontWeight: '900' },
  statusBadge: {
    borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1,
  },
  statusText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },

  // Info grid
  infoGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14,
  },
  infoItem: {
    flex: 1, minWidth: '44%',
    backgroundColor: 'rgba(15,12,10,0.5)',
    borderRadius: 14, padding: 12,
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.08)',
  },
  infoLabel: { color: '#8A8E99', fontSize: 9, fontWeight: '700', letterSpacing: 0.8, marginBottom: 5, textTransform: 'uppercase' },
  infoValue: { color: '#F7F8F8', fontSize: 13, fontWeight: '600' },

  // Meeting
  meetingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 18, paddingVertical: 12, borderTopWidth: 1, borderTopColor: 'rgba(222,126,81,0.08)' },
  meetingIcon: { fontSize: 16 },
  meetingText: { color: '#8A8E99', fontSize: 13, flex: 1 },

  // Footer
  cardFooter: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(222,126,81,0.1)',
  },
  priceLabel: { color: '#8A8E99', fontSize: 10, fontWeight: '600', letterSpacing: 0.5, marginBottom: 4 },
  priceValue: { color: '#F2D8A7', fontSize: 22, fontWeight: '900', letterSpacing: 0.1 },
  priceCurrency: { fontSize: 13, color: '#8A8E99', fontWeight: '500' },

  chatBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(222,126,81,0.1)',
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.25)',
    borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12,
  },
  chatBtnIcon: { fontSize: 16 },
  chatBtnText: { color: '#DE7E51', fontSize: 13, fontWeight: '700' },
})
