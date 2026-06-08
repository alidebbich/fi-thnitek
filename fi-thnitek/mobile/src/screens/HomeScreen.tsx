import React, { useState, useRef, useEffect } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, Alert, Modal, Animated, Easing, StatusBar
} from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

const governorates = [
  'Tunis', 'Sfax', 'Sousse', 'Bizerte', 'Nabeul', 'Monastir', 'Mahdia', 'Kairouan',
  'Gabès', 'Ariana', 'Ben Arous', 'Manouba', 'Zaghouan', 'Siliana', 'Le Kef', 'Jendouba',
  'Béja', 'Gafsa', 'Sidi Bouzid', 'Kasserine', 'Tozeur', 'Kebili', 'Tataouine', 'Médenine',
]

const QUICK_ROUTES = [
  { from: 'Tunis', to: 'Sfax' },
  { from: 'Tunis', to: 'Sousse' },
  { from: 'Sousse', to: 'Monastir' },
  { from: 'Tunis', to: 'Nabeul' },
  { from: 'Sfax', to: 'Gabès' },
]

/* ── Pulsing dot ── */
function PulsingDot({ color = '#DE7E51', size = 8 }: { color?: string; size?: number }) {
  const anim = useRef(new Animated.Value(1)).current
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1.6, duration: 800, easing: Easing.ease, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 1, duration: 800, easing: Easing.ease, useNativeDriver: true }),
      ])
    ).start()
  }, [])
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{ width: size * 2, height: size * 2, borderRadius: size, backgroundColor: color, opacity: 0.25, transform: [{ scale: anim }], position: 'absolute' }} />
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }} />
    </View>
  )
}

/* ── Animated trip card ── */
function TripCard({ trip, onPress, index }: { trip: any; onPress: () => void; index: number }) {
  const slideAnim = useRef(new Animated.Value(40)).current
  const fadeAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, delay: index * 80, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 400, delay: index * 80, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start()
  }, [])

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <TouchableOpacity style={styles.tripCard} onPress={onPress} activeOpacity={0.8}>
        {/* Top row */}
        <View style={styles.tripTopRow}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarLetter}>{trip.driver_name?.[0]?.toUpperCase() ?? '?'}</Text>
          </View>
          <View style={styles.tripTextBlock}>
            <Text style={styles.tripRoute}>{trip.from_city} → {trip.to_city}</Text>
            <Text style={styles.tripTime}>
              {new Date(trip.departure_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
          <View style={styles.trustBadge}>
            <Text style={styles.trustText}>{trip.trust_score} ★</Text>
          </View>
        </View>

        {/* Info row */}
        <View style={styles.tripInfoRow}>
          <View style={styles.infoChip}>
            <Text style={styles.infoChipLabel}>SEATS</Text>
            <Text style={styles.infoChipValue}>{trip.seats_remaining}</Text>
          </View>
          <View style={styles.infoChip}>
            <Text style={styles.infoChipLabel}>DRIVER</Text>
            <Text style={styles.infoChipValue}>{trip.driver_name}</Text>
          </View>
          <View style={[styles.infoChip, styles.priceChip]}>
            <Text style={styles.priceLabel}>PRICE</Text>
            <Text style={styles.priceValue}>{trip.segment_price} TND</Text>
          </View>
        </View>

        {/* Book button */}
        <TouchableOpacity style={styles.bookButton} onPress={onPress} activeOpacity={0.85}>
          <Text style={styles.bookButtonText}>View & Book →</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  )
}

export default function HomeScreen({ navigation }: any) {
  const { user, logout } = useAuth()
  const [fromCity, setFromCity] = useState('')
  const [toCity, setToCity] = useState('')
  const [date, setDate] = useState('')
  const [seats, setSeats] = useState('1')
  const [trips, setTrips] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [cityModal, setCityModal] = useState<'from' | 'to' | null>(null)

  // Header animations
  const headerFade = useRef(new Animated.Value(0)).current
  const headerSlide = useRef(new Animated.Value(-20)).current
  const cardScale = useRef(new Animated.Value(0.96)).current
  const pulseAnim = useRef(new Animated.Value(1)).current

  useEffect(() => {
    // Entrance
    Animated.parallel([
      Animated.timing(headerFade, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(headerSlide, { toValue: 0, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.spring(cardScale, { toValue: 1, useNativeDriver: true, tension: 60, friction: 8 }),
    ]).start()

    // Pulse the search button glow
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.04, duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start()
  }, [])

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const dateOptions = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return {
      id: d.toISOString().slice(0, 10),
      weekday: weekDays[d.getDay()],
      day: d.getDate(),
      month: d.toLocaleString('en-US', { month: 'short' }),
    }
  })

  const selectCity = (city: string) => {
    if (cityModal === 'from') { setFromCity(city); if (city === toCity) setToCity('') }
    else setToCity(city)
    setCityModal(null)
  }

  const availableDestinations = governorates.filter(c => c !== fromCity)

  const increment = () => setSeats(s => String(Math.min(6, (Number(s) || 1) + 1)))
  const decrement = () => setSeats(s => String(Math.max(1, (Number(s) || 1) - 1)))

  const applyQuickRoute = (from: string, to: string) => {
    setFromCity(from); setToCity(to); setTrips([]); setSearched(false)
  }

  const searchTrips = async () => {
    if (!fromCity || !toCity || !date) {
      return Alert.alert('Missing info', 'Please select departure, destination, and date.')
    }
    setLoading(true)
    setSearched(true)
    try {
      // Read Women-Only preference from storage
      let womenOnly = false
      try {
        const prefs = await AsyncStorage.getItem('fi_preferences')
        if (prefs) womenOnly = JSON.parse(prefs)?.womenOnly ?? false
      } catch { /* ignore */ }

      const res = await api.get('/api/trips/search', {
        params: { 
          from_city: fromCity, 
          to_city: toCity, 
          date, 
          seats,
          ...(womenOnly ? { women_only: true } : {}),
        },
      })
      setTrips(res.data.trips || [])
      if (!res.data.trips?.length) Alert.alert('No rides found', 'Try a different date or route.')
    } catch {
      Alert.alert('Search error', 'Unable to fetch available rides.')
    }
    setLoading(false)
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#18191C" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* ── HERO ── */}
        <Animated.View style={[styles.hero, { opacity: headerFade, transform: [{ translateY: headerSlide }] }]}>
          <View style={styles.heroGlow} />
          <View style={styles.heroGlow2} />

          {/* Logo + greeting */}
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.heroLogo}>Fi <Text style={styles.heroLogoAccent}>Thnitek</Text></Text>
              <Text style={styles.heroGreeting}>Welcome back, {user?.full_name?.split(' ')[0]} 👋</Text>
            </View>
            <TouchableOpacity style={styles.logoutPill} onPress={logout}>
              <Text style={styles.logoutPillText}>Logout</Text>
            </TouchableOpacity>
          </View>

          {/* Live badge */}
          <View style={styles.liveBadge}>
            <PulsingDot color="#22c55e" size={6} />
            <Text style={styles.liveBadgeText}>Live trips available</Text>
          </View>

          <Text style={styles.heroTagline}>
            Find trusted shared rides across all 24 Tunisian governorates.
          </Text>

          {/* Quick routes */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickScroll} contentContainerStyle={{ gap: 10 }}>
            {QUICK_ROUTES.map((r, i) => (
              <TouchableOpacity key={i} style={styles.quickChip} onPress={() => applyQuickRoute(r.from, r.to)} activeOpacity={0.75}>
                <Text style={styles.quickChipText}>{r.from} → {r.to}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        {/* ── SEARCH CARD ── */}
        <Animated.View style={[styles.searchCard, { transform: [{ scale: cardScale }] }]}>
          <Text style={styles.cardTitle}>Find a Ride</Text>

          {/* From */}
          <Text style={styles.fieldLabel}>DEPARTURE</Text>
          <TouchableOpacity style={styles.selector} onPress={() => setCityModal('from')} activeOpacity={0.8}>
            <Text style={[styles.selectorText, !fromCity && styles.selectorPlaceholder]}>
              {fromCity || 'Choose departure city'}
            </Text>
            <Text style={styles.selectorArrow}>▼</Text>
          </TouchableOpacity>

          {/* Swap arrow */}
          <View style={styles.swapRow}>
            <View style={styles.swapLine} />
            <TouchableOpacity style={styles.swapBtn} onPress={() => { const t = fromCity; setFromCity(toCity); setToCity(t) }}>
              <Text style={styles.swapBtnText}>⇅</Text>
            </TouchableOpacity>
            <View style={styles.swapLine} />
          </View>

          {/* To */}
          <Text style={styles.fieldLabel}>DESTINATION</Text>
          <TouchableOpacity style={styles.selector} onPress={() => setCityModal('to')} activeOpacity={0.8}>
            <Text style={[styles.selectorText, !toCity && styles.selectorPlaceholder]}>
              {toCity || 'Choose destination city'}
            </Text>
            <Text style={styles.selectorArrow}>▼</Text>
          </TouchableOpacity>

          {/* Date */}
          <Text style={styles.fieldLabel}>DATE</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 18 }}>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {dateOptions.map(item => {
                const active = date === item.id
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.dateCard, active && styles.dateCardActive]}
                    onPress={() => setDate(item.id)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.dateWeek, active && styles.dateActiveText]}>{item.weekday}</Text>
                    <Text style={[styles.dateNum, active && styles.dateActiveText]}>{item.day}</Text>
                    <Text style={[styles.dateMonth, active && styles.dateActiveText]}>{item.month}</Text>
                  </TouchableOpacity>
                )
              })}
            </View>
          </ScrollView>

          {/* Seats */}
          <Text style={styles.fieldLabel}>SEATS NEEDED</Text>
          <View style={styles.counterRow}>
            <TouchableOpacity style={styles.counterBtn} onPress={decrement} activeOpacity={0.8}>
              <Text style={styles.counterSym}>−</Text>
            </TouchableOpacity>
            <View style={styles.counterDisplay}>
              <Text style={styles.counterValue}>{seats}</Text>
              <Text style={styles.counterSub}>seat{Number(seats) > 1 ? 's' : ''}</Text>
            </View>
            <TouchableOpacity style={styles.counterBtn} onPress={increment} activeOpacity={0.8}>
              <Text style={styles.counterSym}>+</Text>
            </TouchableOpacity>
          </View>

          {/* Search button */}
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity
              style={[styles.searchBtn, loading && styles.searchBtnLoading]}
              onPress={searchTrips}
              disabled={loading}
              activeOpacity={0.85}
            >
              <Text style={styles.searchBtnText}>
                {loading ? 'Searching rides…' : '🔍  Search Rides'}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>

        {/* ── RESULTS ── */}
        {searched && (
          <View style={styles.resultsSection}>
            <Text style={styles.resultsTitle}>
              {trips.length > 0 ? `${trips.length} ride${trips.length !== 1 ? 's' : ''} found` : 'No rides found'}
            </Text>
            {fromCity && toCity ? (
              <Text style={styles.resultsRoute}>{fromCity} → {toCity}</Text>
            ) : null}

            {trips.map((trip, i) => (
              <TripCard
                key={trip.id}
                trip={trip}
                index={i}
                onPress={() => navigation.navigate('TripDetail', { trip })}
              />
            ))}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ── CITY MODAL ── */}
      <Modal visible={cityModal !== null} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>
              {cityModal === 'from' ? '🚦 Choose Departure' : '📍 Choose Destination'}
            </Text>
            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {(cityModal === 'from' ? governorates : availableDestinations).map(city => (
                <TouchableOpacity key={city} style={styles.cityRow} onPress={() => selectCity(city)} activeOpacity={0.7}>
                  <Text style={styles.cityText}>{city}</Text>
                  <Text style={styles.cityArrow}>›</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.modalClose} onPress={() => setCityModal(null)} activeOpacity={0.8}>
              <Text style={styles.modalCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#18191C' },
  scroll: { flex: 1 },
  content: { paddingBottom: 100 },

  // ── Hero ──
  hero: {
    backgroundColor: '#222429',
    padding: 24, paddingTop: 60,
    borderBottomLeftRadius: 36, borderBottomRightRadius: 36,
    borderBottomWidth: 1, borderBottomColor: 'rgba(222,126,81,0.12)',
    overflow: 'hidden', marginBottom: 8,
  },
  heroGlow: {
    position: 'absolute', width: 300, height: 300, borderRadius: 150,
    backgroundColor: '#DE7E51', top: -100, right: -80, opacity: 0.07,
  },
  heroGlow2: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    backgroundColor: '#F2D8A7', bottom: -60, left: -40, opacity: 0.05,
  },
  heroTop: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 16,
  },
  heroLogo: { fontSize: 34, fontWeight: '900', color: '#F7F8F8', letterSpacing: 0.3 },
  heroLogoAccent: { color: '#DE7E51' },
  heroGreeting: { fontSize: 15, color: '#8A8E99', marginTop: 4, fontWeight: '500' },
  logoutPill: {
    backgroundColor: 'rgba(222,126,81,0.1)',
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.2)',
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8,
  },
  logoutPillText: { color: '#DE7E51', fontSize: 12, fontWeight: '700' },
  liveBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(34,197,94,0.08)',
    borderWidth: 1, borderColor: 'rgba(34,197,94,0.2)',
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7,
    alignSelf: 'flex-start', marginBottom: 14,
  },
  liveBadgeText: { color: '#22c55e', fontSize: 12, fontWeight: '700' },
  heroTagline: {
    fontSize: 15, color: '#8A8E99', lineHeight: 22,
    maxWidth: '85%', marginBottom: 18,
  },
  quickScroll: { marginBottom: 4 },
  quickChip: {
    backgroundColor: 'rgba(222,126,81,0.1)',
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.2)',
    borderRadius: 20, paddingHorizontal: 16, paddingVertical: 9,
  },
  quickChipText: { color: '#F7F8F8', fontSize: 13, fontWeight: '600' },

  // ── Search card ──
  searchCard: {
    margin: 16,
    backgroundColor: '#222429',
    borderRadius: 32, padding: 22,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.15)',
    shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 28,
    shadowOffset: { width: 0, height: 14 }, elevation: 14,
  },
  cardTitle: {
    fontSize: 20, fontWeight: '800', color: '#F7F8F8',
    marginBottom: 20, letterSpacing: 0.2,
  },
  fieldLabel: {
    color: '#8A8E99', fontSize: 10, fontWeight: '700',
    letterSpacing: 0.9, marginBottom: 10,
  },
  selector: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 18, paddingVertical: 17,
    borderRadius: 18, backgroundColor: '#251F19',
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.18)', marginBottom: 16,
  },
  selectorText: { color: '#F7F8F8', fontSize: 16, fontWeight: '600', flex: 1 },
  selectorPlaceholder: { color: '#8A8E99', fontWeight: '400' },
  selectorArrow: { color: '#DE7E51', fontSize: 13 },

  // Swap
  swapRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: -8, marginBottom: 12 },
  swapLine: { flex: 1, height: 1, backgroundColor: 'rgba(222,126,81,0.1)' },
  swapBtn: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: 'rgba(222,126,81,0.1)',
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  swapBtnText: { color: '#DE7E51', fontSize: 18, fontWeight: '700' },

  // Dates
  dateCard: {
    width: 72, borderRadius: 18, paddingVertical: 16, paddingHorizontal: 8,
    backgroundColor: '#251F19', borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.12)',
    alignItems: 'center',
  },
  dateCardActive: {
    backgroundColor: '#DE7E51', borderColor: '#DE7E51',
    shadowColor: '#DE7E51', shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  dateWeek: { color: '#8A8E99', fontSize: 11, fontWeight: '600', marginBottom: 6 },
  dateNum: { color: '#F7F8F8', fontSize: 22, fontWeight: '900', marginBottom: 4 },
  dateMonth: { color: '#8A8E99', fontSize: 10 },
  dateActiveText: { color: '#F7F8F8' },

  // Counter
  counterRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
  counterBtn: {
    width: 54, height: 54, borderRadius: 18, backgroundColor: '#251F19',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.18)',
  },
  counterSym: { color: '#DE7E51', fontSize: 28, fontWeight: '700', lineHeight: 32 },
  counterDisplay: {
    flex: 1, height: 54, borderRadius: 18, backgroundColor: '#251F19',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.18)',
  },
  counterValue: { color: '#DE7E51', fontSize: 22, fontWeight: '900' },
  counterSub: { color: '#8A8E99', fontSize: 10, fontWeight: '600', marginTop: 2 },

  // Search button
  searchBtn: {
    borderRadius: 20, backgroundColor: '#DE7E51', paddingVertical: 20,
    alignItems: 'center',
    shadowColor: '#DE7E51', shadowOpacity: 0.45, shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 }, elevation: 12,
  },
  searchBtnLoading: { opacity: 0.75 },
  searchBtnText: { color: '#F7F8F8', fontSize: 17, fontWeight: '800', letterSpacing: 0.3 },

  // ── Results ──
  resultsSection: { paddingHorizontal: 16, paddingTop: 24 },
  resultsTitle: { color: '#F7F8F8', fontSize: 22, fontWeight: '900', marginBottom: 4 },
  resultsRoute: { color: '#8A8E99', fontSize: 13, marginBottom: 20 },

  // ── Trip card ──
  tripCard: {
    backgroundColor: '#222429', borderRadius: 28, padding: 22,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.12)',
    marginBottom: 16,
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 18, shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  tripTopRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  avatarCircle: {
    width: 54, height: 54, borderRadius: 18, backgroundColor: 'rgba(222,126,81,0.15)',
    justifyContent: 'center', alignItems: 'center', marginRight: 14,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.25)',
  },
  avatarLetter: { color: '#DE7E51', fontSize: 22, fontWeight: '900' },
  tripTextBlock: { flex: 1 },
  tripRoute: { color: '#F7F8F8', fontSize: 18, fontWeight: '800', letterSpacing: 0.1 },
  tripTime: { color: '#8A8E99', fontSize: 13, marginTop: 4 },
  trustBadge: {
    backgroundColor: 'rgba(222,126,81,0.12)',
    borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8,
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.25)',
  },
  trustText: { color: '#DE7E51', fontSize: 12, fontWeight: '700' },
  tripInfoRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  infoChip: {
    flex: 1, backgroundColor: 'rgba(15,12,10,0.6)',
    borderRadius: 14, padding: 12,
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.1)',
  },
  infoChipLabel: { color: '#8A8E99', fontSize: 9, fontWeight: '700', letterSpacing: 0.7, marginBottom: 4 },
  infoChipValue: { color: '#F7F8F8', fontSize: 13, fontWeight: '600' },
  priceChip: { backgroundColor: 'rgba(222,126,81,0.08)', borderColor: 'rgba(222,126,81,0.2)' },
  priceLabel: { color: '#8A8E99', fontSize: 9, fontWeight: '700', letterSpacing: 0.7, marginBottom: 4 },
  priceValue: { color: '#F2D8A7', fontSize: 15, fontWeight: '900' },
  bookButton: {
    backgroundColor: '#DE7E51', borderRadius: 16, paddingVertical: 14,
    alignItems: 'center',
    shadowColor: '#DE7E51', shadowOpacity: 0.35, shadowRadius: 14, shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  bookButtonText: { color: '#F7F8F8', fontWeight: '800', fontSize: 15, letterSpacing: 0.3 },

  // ── Modal ──
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#222429',
    borderTopLeftRadius: 32, borderTopRightRadius: 32,
    padding: 24, maxHeight: '72%',
    borderTopWidth: 1.5, borderTopColor: 'rgba(222,126,81,0.2)',
  },
  modalHandle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: 'rgba(222,126,81,0.3)', alignSelf: 'center', marginBottom: 20,
  },
  modalTitle: { color: '#F7F8F8', fontSize: 18, fontWeight: '800', marginBottom: 18, letterSpacing: 0.2 },
  modalScroll: { marginBottom: 10 },
  cityRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(222,126,81,0.08)',
  },
  cityText: { color: '#F7F8F8', fontSize: 16, fontWeight: '500' },
  cityArrow: { color: '#DE7E51', fontSize: 20, fontWeight: '700' },
  modalClose: {
    marginTop: 14, alignItems: 'center', paddingVertical: 16,
    borderRadius: 18, backgroundColor: '#251F19',
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.2)',
  },
  modalCloseText: { color: '#DE7E51', fontSize: 15, fontWeight: '700' },
})
