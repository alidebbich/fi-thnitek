import React, { useEffect, useRef, useState } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  Animated, Easing, Alert, TextInput, KeyboardAvoidingView,
  Platform, ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

interface Booking {
  id: string
  from_city: string
  to_city: string
  departure_time: string
  status: string
  price: number
  driver_name: string
  seats_booked: number
}

const STATUS: Record<string, { color: string; label: string; emoji: string }> = {
  pending:   { color: '#F59E0B', label: 'Pending',   emoji: '⏳' },
  confirmed: { color: '#22c55e', label: 'Confirmed', emoji: '✅' },
  cancelled: { color: '#DE7E51', label: 'Cancelled', emoji: '❌' },
  completed: { color: '#F2D8A7', label: 'Completed', emoji: '🏁' },
}

export default function ProfileScreen({ navigation }: any) {
  const { user, logout, updateUser } = useAuth()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  // ── Edit mode state ──
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editName, setEditName] = useState(user?.full_name ?? '')
  const [editBio, setEditBio] = useState('')

  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(30)).current
  const editSlide = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start()

    api.get('/api/bookings/my')
      .then(res => setBookings(res.data.bookings || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  // Sync editName when user changes
  useEffect(() => {
    setEditName(user?.full_name ?? '')
  }, [user?.full_name])

  const openEdit = () => {
    setEditName(user?.full_name ?? '')
    setEditBio('')
    setEditing(true)
    Animated.spring(editSlide, { toValue: 1, useNativeDriver: true, tension: 60, friction: 8 }).start()
  }

  const cancelEdit = () => {
    setEditing(false)
    Animated.timing(editSlide, { toValue: 0, duration: 200, useNativeDriver: true }).start()
  }

  const handleSave = async () => {
    const trimmedName = editName.trim()
    if (!trimmedName) return Alert.alert('Required', 'Name cannot be empty.')

    setSaving(true)
    try {
      const res = await api.post('/api/auth/update-profile', {
        full_name: trimmedName,
        bio: editBio.trim() || undefined,
      })
      // ── Immediately update local state — no logout needed ──
      updateUser({
        full_name: res.data.user?.full_name ?? trimmedName,
        ...(res.data.user?.avatar_url ? { avatar_url: res.data.user.avatar_url } : {}),
      })
      Alert.alert('✅ Saved', 'Your profile has been updated.')
      cancelEdit()
    } catch (err: any) {
      Alert.alert('Save Failed', err?.response?.data?.message || 'Could not update profile.')
    } finally {
      setSaving(false)
    }
  }

  const initials = (user?.full_name ?? '?')
    .split(' ').slice(0, 2).map((n: string) => n[0]).join('').toUpperCase()

  const stats = {
    total: bookings.length,
    completed: bookings.filter(b => b.status === 'completed').length,
    pending: bookings.filter(b => b.status === 'pending').length,
  }

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ])
  }

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {/* Glow */}
      <View style={styles.glow} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

            {/* ── PROFILE HERO ── */}
            <View style={styles.heroCard}>
              <View style={styles.heroGlow} />

              {/* Avatar */}
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>

              {editing ? (
                /* ── Edit Form ── */
                <Animated.View style={{ width: '100%', transform: [{ scale: editSlide.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) }] }}>
                  <Text style={styles.fieldLabel}>FULL NAME</Text>
                  <TextInput
                    style={styles.editInput}
                    value={editName}
                    onChangeText={setEditName}
                    placeholder="Your full name"
                    placeholderTextColor="#5C6066"
                    autoCapitalize="words"
                    returnKeyType="next"
                    editable={!saving}
                  />
                  <Text style={[styles.fieldLabel, { marginTop: 12 }]}>BIO (optional)</Text>
                  <TextInput
                    style={[styles.editInput, { height: 72, textAlignVertical: 'top', paddingTop: 12 }]}
                    value={editBio}
                    onChangeText={setEditBio}
                    placeholder="Tell others about yourself..."
                    placeholderTextColor="#5C6066"
                    multiline
                    maxLength={120}
                    editable={!saving}
                  />

                  <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
                    <TouchableOpacity
                      style={styles.cancelBtn}
                      onPress={cancelEdit}
                      disabled={saving}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.cancelBtnText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.saveBtn, saving && { opacity: 0.6 }]}
                      onPress={handleSave}
                      disabled={saving}
                      activeOpacity={0.85}
                    >
                      {saving
                        ? <ActivityIndicator color="#F7F8F8" size="small" />
                        : <Text style={styles.saveBtnText}>Save Changes</Text>
                      }
                    </TouchableOpacity>
                  </View>
                </Animated.View>
              ) : (
                /* ── View Mode ── */
                <>
                  <Text style={styles.userName}>{user?.full_name ?? 'User'}</Text>
                  {user?.phone_number && (
                    <Text style={styles.userPhone}>📱 +216 {user.phone_number}</Text>
                  )}
                  {user?.email && (
                    <Text style={styles.userEmail}>✉️ {user.email}</Text>
                  )}
                  <View style={styles.verifiedBadge}>
                    <Text style={styles.verifiedText}>✓ OTP Verified</Text>
                  </View>

                  <TouchableOpacity style={styles.editBtn} onPress={openEdit} activeOpacity={0.85}>
                    <Text style={styles.editBtnText}>✏️  Edit Profile</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>

            {/* ── STATS ── */}
            <View style={styles.statsRow}>
              {[
                { label: 'Total', value: stats.total, color: '#F7F8F8', emoji: '🚗' },
                { label: 'Done', value: stats.completed, color: '#22c55e', emoji: '✅' },
                { label: 'Pending', value: stats.pending, color: '#F59E0B', emoji: '⏳' },
              ].map(s => (
                <View key={s.label} style={styles.statBox}>
                  <Text style={styles.statEmoji}>{s.emoji}</Text>
                  <Text style={[styles.statValue, { color: s.color }]}>{loading ? '…' : s.value}</Text>
                  <Text style={styles.statLabel}>{s.label}</Text>
                </View>
              ))}
            </View>

            {/* ── RECENT BOOKINGS ── */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Recent Rides</Text>
                <TouchableOpacity onPress={() => navigation.navigate('MyBookings')} activeOpacity={0.7}>
                  <Text style={styles.seeAll}>View all →</Text>
                </TouchableOpacity>
              </View>

              {loading ? (
                <View style={styles.loadingBox}>
                  <Text style={styles.loadingText}>Loading…</Text>
                </View>
              ) : bookings.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Text style={styles.emptyEmoji}>📋</Text>
                  <Text style={styles.emptyTitle}>No bookings yet</Text>
                  <Text style={styles.emptySubtitle}>Search for a trip to get started</Text>
                  <TouchableOpacity style={styles.searchBtn} onPress={() => navigation.navigate('Home')} activeOpacity={0.85}>
                    <Text style={styles.searchBtnText}>Find a Ride →</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                bookings.slice(0, 5).map(b => {
                  const s = STATUS[b.status] ?? { color: '#8A8E99', label: b.status, emoji: '•' }
                  const dep = new Date(b.departure_time)
                  return (
                    <View key={b.id} style={styles.bookingRow}>
                      <Text style={styles.bookingEmoji}>{s.emoji}</Text>
                      <View style={styles.bookingInfo}>
                        <Text style={styles.bookingRoute}>
                          {b.from_city} <Text style={styles.arrow}>→</Text> {b.to_city}
                        </Text>
                        <Text style={styles.bookingMeta}>
                          {dep.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })} · {b.driver_name}
                        </Text>
                      </View>
                      <View style={styles.bookingRight}>
                        <Text style={styles.bookingPrice}>{b.price} TND</Text>
                        <Text style={[styles.bookingStatus, { color: s.color }]}>{s.label}</Text>
                      </View>
                    </View>
                  )
                })
              )}
            </View>

            {/* ── QUICK ACTIONS ── */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Account</Text>
              {[
                { icon: '⚙️', label: 'Settings', onPress: () => navigation.navigate('Settings') },
                { icon: '🔒', label: 'Privacy', onPress: () => Alert.alert('Privacy', 'Your data is encrypted and never sold.') },
                { icon: '💬', label: 'Support', onPress: () => Alert.alert('Support', 'Contact: support@fithnitek.tn') },
                { icon: '⭐', label: 'Rate the App', onPress: () => Alert.alert('Thanks!', 'App store review coming soon.') },
              ].map((item, i) => (
                <TouchableOpacity key={i} style={styles.actionRow} onPress={item.onPress} activeOpacity={0.75}>
                  <View style={styles.actionIconBox}>
                    <Text style={styles.actionIcon}>{item.icon}</Text>
                  </View>
                  <Text style={styles.actionLabel}>{item.label}</Text>
                  <Text style={styles.actionChevron}>›</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* ── SIGN OUT ── */}
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
              <Text style={styles.logoutText}>🚪  Sign Out</Text>
            </TouchableOpacity>

            <Text style={styles.version}>Fi Thnitek · v1.0.0</Text>
            <View style={{ height: 120 }} />
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#18191C' },
  glow: {
    position: 'absolute', top: -80, right: -80, width: 300, height: 300,
    borderRadius: 150, backgroundColor: '#DE7E51', opacity: 0.06,
  },
  content: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 120 },

  // Hero
  heroCard: {
    backgroundColor: '#222429', borderRadius: 28, padding: 28,
    alignItems: 'center', marginBottom: 16,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.18)', overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute', top: -60, right: -60, width: 200, height: 200,
    borderRadius: 100, backgroundColor: '#DE7E51', opacity: 0.08,
  },
  avatar: {
    width: 80, height: 80, borderRadius: 26,
    backgroundColor: 'rgba(222,126,81,0.15)',
    borderWidth: 2.5, borderColor: 'rgba(222,126,81,0.4)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
    shadowColor: '#DE7E51', shadowOpacity: 0.3, shadowRadius: 20, elevation: 8,
  },
  avatarText: { color: '#DE7E51', fontSize: 30, fontWeight: '900' },
  userName: { color: '#F7F8F8', fontSize: 22, fontWeight: '900', marginBottom: 6, textAlign: 'center' },
  userPhone: { color: '#8A8E99', fontSize: 14, marginBottom: 4 },
  userEmail: { color: '#8A8E99', fontSize: 13, marginBottom: 14 },
  verifiedBadge: {
    backgroundColor: 'rgba(34,197,94,0.1)', borderWidth: 1, borderColor: 'rgba(34,197,94,0.3)',
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 6, marginBottom: 16,
  },
  verifiedText: { color: '#22c55e', fontSize: 12, fontWeight: '700' },
  editBtn: {
    backgroundColor: 'rgba(222,126,81,0.1)',
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.25)',
    borderRadius: 14, paddingHorizontal: 20, paddingVertical: 10,
  },
  editBtnText: { color: '#DE7E51', fontSize: 14, fontWeight: '700' },

  // Edit form
  fieldLabel: { color: '#8A8E99', fontSize: 10, fontWeight: '700', letterSpacing: 1, marginBottom: 8, alignSelf: 'flex-start', width: '100%' },
  editInput: {
    width: '100%', backgroundColor: '#18191C', color: '#F7F8F8',
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.2)',
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 16, fontWeight: '500',
  },
  cancelBtn: {
    flex: 1, borderRadius: 14, paddingVertical: 14, alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  cancelBtnText: { color: '#8A8E99', fontSize: 14, fontWeight: '700' },
  saveBtn: {
    flex: 2, borderRadius: 14, paddingVertical: 14, alignItems: 'center',
    backgroundColor: '#DE7E51',
    shadowColor: '#DE7E51', shadowOpacity: 0.4, shadowRadius: 12, elevation: 8,
  },
  saveBtnText: { color: '#F7F8F8', fontSize: 15, fontWeight: '800' },

  // Stats
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statBox: {
    flex: 1, backgroundColor: '#222429', borderRadius: 20, padding: 18,
    alignItems: 'center', borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.12)',
  },
  statEmoji: { fontSize: 20, marginBottom: 6 },
  statValue: { fontSize: 26, fontWeight: '900', marginBottom: 4 },
  statLabel: { color: '#8A8E99', fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },

  // Section
  section: {
    backgroundColor: '#222429', borderRadius: 24, padding: 20, marginBottom: 16,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.12)',
  },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { color: '#F7F8F8', fontSize: 16, fontWeight: '800' },
  seeAll: { color: '#DE7E51', fontSize: 13, fontWeight: '600' },

  // Bookings
  bookingRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 14, borderTopWidth: 1, borderTopColor: 'rgba(222,126,81,0.06)',
  },
  bookingEmoji: { fontSize: 22 },
  bookingInfo: { flex: 1 },
  bookingRoute: { color: '#F7F8F8', fontWeight: '700', fontSize: 14, marginBottom: 3 },
  arrow: { color: '#DE7E51' },
  bookingMeta: { color: '#8A8E99', fontSize: 12 },
  bookingRight: { alignItems: 'flex-end' },
  bookingPrice: { color: '#F2D8A7', fontWeight: '800', fontSize: 15 },
  bookingStatus: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  loadingBox: { padding: 20, alignItems: 'center' },
  loadingText: { color: '#8A8E99', fontSize: 14 },
  emptyBox: { alignItems: 'center', paddingVertical: 24 },
  emptyEmoji: { fontSize: 44, marginBottom: 10 },
  emptyTitle: { color: '#F7F8F8', fontWeight: '700', fontSize: 16, marginBottom: 6 },
  emptySubtitle: { color: '#8A8E99', fontSize: 13, marginBottom: 18 },
  searchBtn: { backgroundColor: '#DE7E51', borderRadius: 14, paddingHorizontal: 24, paddingVertical: 12 },
  searchBtnText: { color: '#F7F8F8', fontWeight: '700', fontSize: 14 },

  // Actions
  actionRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingVertical: 14, borderTopWidth: 1, borderTopColor: 'rgba(222,126,81,0.06)',
  },
  actionIconBox: {
    width: 40, height: 40, borderRadius: 13,
    backgroundColor: 'rgba(222,126,81,0.08)', alignItems: 'center', justifyContent: 'center',
  },
  actionIcon: { fontSize: 19 },
  actionLabel: { flex: 1, color: '#F7F8F8', fontSize: 15, fontWeight: '500' },
  actionChevron: { color: '#8A8E99', fontSize: 22 },

  // Logout
  logoutBtn: {
    backgroundColor: 'rgba(222,126,81,0.08)', borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.2)',
    borderRadius: 20, paddingVertical: 18, alignItems: 'center', marginBottom: 14,
  },
  logoutText: { color: '#DE7E51', fontSize: 16, fontWeight: '700' },
  version: { color: '#374151', fontSize: 11, textAlign: 'center', marginTop: 6 },
})
