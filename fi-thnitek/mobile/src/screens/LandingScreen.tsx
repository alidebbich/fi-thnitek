import React, { useEffect, useRef, useState } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, Animated, Easing, StatusBar, Dimensions, Image
} from 'react-native'
import { useAuth } from '../context/AuthContext'
import LogoMark from '../components/LogoMark'

const { width: SCREEN_W } = Dimensions.get('window')

/* ─── DATA ─── */
const FEATURES = [
  { icon: '🗺️', title: 'Waypoint Routing', desc: 'Book any segment along a driver\'s route — not just start to end.' },
  { icon: '🪪', title: 'CIN Verified', desc: 'Every driver\'s national ID is verified before their first trip.' },
  { icon: '👩', title: 'Women-Only Trips', desc: 'Exclusive safe trips created for female passengers — a first in Tunisia.' },
  { icon: '💳', title: 'Cash & D17', desc: 'Supports both cash and Tunisia\'s D17 digital wallet natively.' },
  { icon: '💬', title: 'Real-Time Chat', desc: 'Instant WebSocket messaging between driver and passengers.' },
  { icon: '⭐', title: 'Trust Score', desc: 'Dynamic ratings earned through verified ride history.' },
]

const STEPS = [
  { num: '01', icon: '🔍', title: 'Search a Route', desc: 'Enter your departure city, destination, date, and seats.' },
  { num: '02', icon: '🚗', title: 'Pick Your Ride', desc: 'Browse verified drivers with prices and trust scores.' },
  { num: '03', icon: '💬', title: 'Book & Chat', desc: 'One tap to request a booking, then chat with your driver.' },
  { num: '04', icon: '✅', title: 'Travel Smart', desc: 'Meet at the agreed point and pay on arrival.' },
]

const STATS = [
  { value: '24', label: 'Governorates' },
  { value: '100%', label: 'OTP Verified' },
  { value: '4 Steps', label: 'To Book' },
  { value: 'Live', label: 'WebSocket Chat' },
]

const TESTIMONIALS = [
  { name: 'Sarra M.', city: 'Tunis → Sousse', text: 'Finally a carpooling app that feels safe. The women-only option is a game-changer!', trust: 98, avatar: '👩' },
  { name: 'Ahmed B.', city: 'Sfax → Tunis', text: 'Posted my route and had 3 passengers in 20 minutes. Great way to offset fuel costs.', trust: 94, avatar: '👨' },
  { name: 'Mariem K.', city: 'Bizerte → Tunis', text: 'The waypoint booking is brilliant. I can get dropped exactly where I need.', trust: 91, avatar: '👩' },
]

const TRUST_POINTS = [
  { icon: '🪪', text: 'CIN identity verified by the system', color: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.2)' },
  { icon: '📱', text: 'OTP login — no passwords, no leaks', color: 'rgba(222,126,81,0.08)', border: 'rgba(222,126,81,0.2)' },
  { icon: '⭐', text: 'Trust score from verified ride history', color: 'rgba(212,165,116,0.08)', border: 'rgba(212,165,116,0.2)' },
  { icon: '👩', text: 'Women-only trips for safe female travel', color: 'rgba(222,126,81,0.08)', border: 'rgba(222,126,81,0.2)' },
]

const TICKER = ['Tunis', 'Sfax', 'Sousse', 'Bizerte', 'Nabeul', 'Monastir', 'Mahdia', 'Kairouan', 'Gabès', 'Ariana']

/* ─── Animated Feature Card ─── */
function FeatureCard({ item, index }: { item: typeof FEATURES[0]; index: number }) {
  const fade = useRef(new Animated.Value(0)).current
  const slide = useRef(new Animated.Value(24)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 500, delay: index * 80, useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 500, delay: index * 80, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start()
  }, [])

  return (
    <Animated.View style={[styles.featureCard, { opacity: fade, transform: [{ translateY: slide }] }]}>
      <View style={styles.featureIconBadge}>
        <Text style={styles.featureIcon}>{item.icon}</Text>
      </View>
      <Text style={styles.featureTitle}>{item.title}</Text>
      <Text style={styles.featureDesc}>{item.desc}</Text>
    </Animated.View>
  )
}

/* ─── Testimonial Card ─── */
function TestimonialCard({ item }: { item: typeof TESTIMONIALS[0] }) {
  return (
    <View style={styles.testimonialCard}>
      <Text style={styles.testimonialQuote}>"</Text>
      <Text style={styles.testimonialText}>{item.text}</Text>
      <View style={styles.testimonialFooter}>
        <View style={styles.testimonialAvatar}>
          <Text style={styles.testimonialAvatarText}>{item.avatar}</Text>
        </View>
        <View style={styles.testimonialInfo}>
          <Text style={styles.testimonialName}>{item.name}</Text>
          <Text style={styles.testimonialCity}>{item.city}</Text>
        </View>
        <View style={styles.trustBadge}>
          <Text style={styles.trustBadgeText}>{item.trust} ★</Text>
        </View>
      </View>
    </View>
  )
}

/* ─── MAIN COMPONENT ─── */
export default function LandingScreen({ navigation }: any) {
  const { token } = useAuth()

  const heroFade = useRef(new Animated.Value(0)).current
  const heroSlide = useRef(new Animated.Value(40)).current
  const cardScale = useRef(new Animated.Value(0.94)).current
  const tickerAnim = useRef(new Animated.Value(0)).current
  const [pulsing] = useState(new Animated.Value(1))

  useEffect(() => {
    // Hero entrance
    Animated.parallel([
      Animated.timing(heroFade, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.timing(heroSlide, { toValue: 0, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.spring(cardScale, { toValue: 1, useNativeDriver: true, tension: 50, friction: 8 }),
    ]).start()

    // Ticker scroll
    const ticker = Animated.loop(
      Animated.timing(tickerAnim, { toValue: -SCREEN_W * 1.5, duration: 14000, useNativeDriver: true, easing: Easing.linear })
    )
    ticker.start()

    // Live dot pulse
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulsing, { toValue: 1.5, duration: 800, useNativeDriver: true }),
        Animated.timing(pulsing, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    )
    pulse.start()

    return () => { ticker.stop(); pulse.stop() }
  }, [])

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#18191C" />

      {/* Ambient glows */}
      <View style={styles.glow1} />
      <View style={styles.glow2} />

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

        {/* ═══ HERO ═══ */}
        <Animated.View style={[styles.hero, { opacity: heroFade, transform: [{ translateY: heroSlide }] }]}>
          {/* Logo */}
          <View style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'center', marginBottom: 12 }}>
            <LogoMark size={44} backgroundColor="transparent" brandColor="#DE7E51" accentColor="#F2D8A7" />
            <View>
              <Text style={{ fontSize: 26, fontWeight: '900', color: '#F7F8F8', letterSpacing: -0.5 }}>
                Fi <Text style={{ color: '#DE7E51' }}>Thnitek</Text>
              </Text>
              <Text style={{ fontSize: 11, fontWeight: '600', color: '#8A8E99', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: -2 }}>
                Futuristic Carpooling
              </Text>
            </View>
          </View>

          {/* Live badge */}
          <View style={styles.liveBadge}>
            <Animated.View style={[styles.liveDot, { transform: [{ scale: pulsing }] }]} />
            <Text style={styles.liveBadgeText}>Tunisia's Next-Gen Carpooling</Text>
          </View>

          {/* Headline */}
          <Text style={styles.heroHeadline}>
            Travel Smarter.{'\n'}
            <Text style={styles.heroHeadlineAccent}>Fi Thnitek.</Text>
          </Text>

          <Text style={styles.heroBody}>
            Secure rides, waypoint booking, women-only trips, and real-time driver chat — all in one platform across all 24 Tunisian governorates.
          </Text>

          {/* CTA buttons */}
          <View style={styles.heroCtaRow}>
            <TouchableOpacity
              style={styles.ctaPrimary}
              activeOpacity={0.85}
              onPress={() => {
                if (token) navigation.navigate('Home')
                else navigation.navigate('Login')
              }}
            >
              <Text style={styles.ctaPrimaryText}>🚗 Find a Ride</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.ctaSecondary}
              activeOpacity={0.8}
              onPress={() => {
                if (token) navigation.navigate('PostTrip')
                else navigation.navigate('Login')
              }}
            >
              <Text style={styles.ctaSecondaryText}>Post a Trip →</Text>
            </TouchableOpacity>
          </View>

          {/* Mini stats */}
          <View style={styles.miniStats}>
            {STATS.map((s, i) => (
              <View key={i} style={styles.miniStat}>
                <Text style={styles.miniStatValue}>{s.value}</Text>
                <Text style={styles.miniStatLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* ── Hero card (live route preview) ── */}
        <Animated.View style={[styles.heroCard, { transform: [{ scale: cardScale }] }]}>
          <View style={styles.heroCardHeader}>
            <View>
              <Text style={styles.heroCardLabel}>LIVE ROUTE</Text>
              <Text style={styles.heroCardRoute}>Tunis → Sfax</Text>
            </View>
            <View style={styles.liveIndicator}>
              <Animated.View style={[styles.liveDot, { transform: [{ scale: pulsing }] }]} />
              <Text style={styles.liveText}>Live</Text>
            </View>
          </View>

          {/* Route stops */}
          {['Tunis', 'Hammamet', 'Sousse', 'Sfax'].map((city, i, arr) => (
            <View key={city} style={styles.routeStop}>
              <View style={styles.routeStopLeft}>
                <View style={[styles.routeDot, i === 0 && styles.routeDotStart, i === arr.length - 1 && styles.routeDotEnd]} />
                {i < arr.length - 1 && <View style={styles.routeLine} />}
              </View>
              <View style={styles.routeStopInfo}>
                <Text style={styles.routeStopCity}>{city}</Text>
                <Text style={styles.routeStopType}>{i === 0 ? 'Departure' : i === arr.length - 1 ? 'Arrival' : 'Stop'}</Text>
              </View>
            </View>
          ))}

          <View style={styles.heroCardFooter}>
            {[{ label: 'PRICE', value: '18 TND', color: '#F2D8A7' }, { label: 'SEATS', value: '3 left', color: '#F7F8F8' }, { label: 'TRUST', value: '92 ★', color: '#DE7E51' }].map(item => (
              <View key={item.label} style={styles.heroCardStat}>
                <Text style={styles.heroCardStatLabel}>{item.label}</Text>
                <Text style={[styles.heroCardStatValue, { color: item.color }]}>{item.value}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* ── City Ticker ── */}
        <View style={styles.ticker}>
          <Animated.View style={[styles.tickerInner, { transform: [{ translateX: tickerAnim }] }]}>
            {[...TICKER, ...TICKER, ...TICKER].map((city, i) => (
              <View key={i} style={styles.tickerItem}>
                <Text style={styles.tickerDot}>●</Text>
                <Text style={styles.tickerCity}>{city}</Text>
              </View>
            ))}
          </Animated.View>
        </View>

        {/* ═══ WHY FI THNITEK ═══ */}
        <View style={styles.section}>
          <Text style={styles.sectionEyebrow}>WHY FI THNITEK</Text>
          <Text style={styles.sectionTitle}>Built for Tunisia.{'\n'}<Text style={styles.sectionTitleAccent}>Designed for the future.</Text></Text>
          <Text style={styles.sectionBody}>Every feature crafted around how Tunisians actually travel.</Text>

          <View style={styles.featuresGrid}>
            {FEATURES.map((f, i) => <FeatureCard key={i} item={f} index={i} />)}
          </View>
        </View>

        {/* ═══ HOW IT WORKS ═══ */}
        <View style={[styles.section, styles.sectionAlt]}>
          <Text style={styles.sectionEyebrow}>SIMPLE PROCESS</Text>
          <Text style={styles.sectionTitle}>How it <Text style={styles.sectionTitleAccent}>works</Text></Text>

          {STEPS.map((step, i) => (
            <View key={i} style={styles.stepRow}>
              <View style={[styles.stepIconCircle, i === 0 && styles.stepIconCircleActive]}>
                <Text style={styles.stepIcon}>{step.icon}</Text>
              </View>
              <View style={styles.stepContent}>
                <View style={styles.stepNumRow}>
                  <Text style={styles.stepNum}>{step.num}</Text>
                  <Text style={styles.stepTitle}>{step.title}</Text>
                </View>
                <Text style={styles.stepDesc}>{step.desc}</Text>
              </View>
              {i < STEPS.length - 1 && (
                <View style={styles.stepConnector} />
              )}
            </View>
          ))}
        </View>

        {/* ═══ TRUST & SAFETY ═══ */}
        <View style={styles.section}>
          <Text style={styles.sectionEyebrow}>TRUST & SAFETY</Text>
          <Text style={styles.sectionTitle}>Safety isn't a feature.{'\n'}<Text style={styles.sectionTitleAccent}>It's the foundation.</Text></Text>
          <Text style={styles.sectionBody}>From CIN verification to trust scores, every layer of Fi Thnitek is engineered for safety.</Text>

          <View style={styles.trustList}>
            {TRUST_POINTS.map((item, i) => (
              <View key={i} style={[styles.trustRow, { backgroundColor: item.color, borderColor: item.border }]}>
                <Text style={styles.trustIcon}>{item.icon}</Text>
                <Text style={styles.trustText}>{item.text}</Text>
              </View>
            ))}
          </View>

          {/* Stats 2x2 */}
          <View style={styles.statsGrid}>
            {STATS.map((s, i) => (
              <View key={i} style={styles.statCard}>
                <Text style={styles.statValue}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ═══ TESTIMONIALS ═══ */}
        <View style={[styles.section, styles.sectionAlt]}>
          <Text style={styles.sectionEyebrow}>REAL STORIES</Text>
          <Text style={styles.sectionTitle}>Loved by <Text style={styles.sectionTitleAccent}>Tunisians</Text></Text>

          {TESTIMONIALS.map((t, i) => <TestimonialCard key={i} item={t} />)}
        </View>

        {/* ═══ CTA ═══ */}
        <View style={styles.ctaSection}>
          <View style={styles.ctaGlow1} />
          <View style={styles.ctaGlow2} />
          <Text style={styles.ctaSectionEyebrow}>START NOW</Text>
          <Text style={styles.ctaSectionTitle}>Ready to ride smarter?</Text>
          <Text style={styles.ctaSectionBody}>Join Fi Thnitek and experience Tunisia's most trusted carpooling platform.</Text>
          <TouchableOpacity
            style={styles.ctaMainBtn}
            activeOpacity={0.85}
            onPress={() => navigation.navigate(token ? 'Home' : 'Register')}
          >
            <Text style={styles.ctaMainBtnText}>
              {token ? '🚗 Find a Ride Now' : '⚡ Get Started Free'}
            </Text>
          </TouchableOpacity>
          {!token && (
            <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.ctaSignIn} activeOpacity={0.7}>
              <Text style={styles.ctaSignInText}>Already have an account? <Text style={{ color: '#DE7E51', fontWeight: '700' }}>Sign In</Text></Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerLogo}>🚗 Fi <Text style={{ color: '#DE7E51' }}>Thnitek</Text></Text>
          <Text style={styles.footerTagline}>Tunisia's premium carpooling platform.{'\n'}Safe, verified, and real-time.</Text>
          <Text style={styles.footerCopy}>© 2025 Fi Thnitek — Made with ❤️ for Tunisia</Text>
        </View>

      </ScrollView>
    </View>
  )
}

const CARD_W = SCREEN_W - 32

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#18191C' },
  glow1: { position: 'absolute', width: 380, height: 380, borderRadius: 190, backgroundColor: '#DE7E51', top: -140, left: -120, opacity: 0.07 },
  glow2: { position: 'absolute', width: 280, height: 280, borderRadius: 140, backgroundColor: '#F2D8A7', bottom: 200, right: -80, opacity: 0.05 },

  scroll: { flex: 1 },
  content: { paddingBottom: 0 },

  /* ── Hero ── */
  hero: { paddingHorizontal: 20, paddingTop: 64, paddingBottom: 28 },
  heroLogoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  heroLogoText: { fontSize: 28, fontWeight: '900', color: '#F7F8F8' },
  heroLogoAccent: { color: '#DE7E51' },

  liveBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'rgba(222,126,81,0.07)', borderWidth: 1, borderColor: 'rgba(222,126,81,0.18)',
    borderRadius: 100, paddingHorizontal: 16, paddingVertical: 9,
    alignSelf: 'flex-start', marginBottom: 24,
  },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#DE7E51', shadowColor: '#DE7E51', shadowOpacity: 0.6, shadowRadius: 6, elevation: 4 },
  liveBadgeText: { color: '#8A8E99', fontSize: 12, fontWeight: '600' },

  heroHeadline: { fontSize: 44, fontWeight: '900', color: '#F7F8F8', letterSpacing: -1.2, lineHeight: 50, marginBottom: 18 },
  heroHeadlineAccent: { color: '#DE7E51' },
  heroBody: { color: '#8A8E99', fontSize: 15, lineHeight: 24, marginBottom: 30 },

  heroCtaRow: { flexDirection: 'row', gap: 12, marginBottom: 28 },
  ctaPrimary: {
    flex: 1, backgroundColor: '#DE7E51', borderRadius: 18, paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#DE7E51', shadowOpacity: 0.45, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 12,
  },
  ctaPrimaryText: { color: '#F7F8F8', fontSize: 15, fontWeight: '800' },
  ctaSecondary: {
    flex: 1, backgroundColor: 'rgba(222,126,81,0.08)', borderRadius: 18, paddingVertical: 18,
    alignItems: 'center', borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.25)',
  },
  ctaSecondaryText: { color: '#DE7E51', fontSize: 15, fontWeight: '700' },

  miniStats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  miniStat: {
    flex: 1, minWidth: (SCREEN_W - 60) / 2,
    backgroundColor: 'rgba(34,36,41,0.7)', borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.12)', alignItems: 'center',
  },
  miniStatValue: { color: '#DE7E51', fontSize: 22, fontWeight: '900', marginBottom: 3 },
  miniStatLabel: { color: '#8A8E99', fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },

  /* ── Hero Card ── */
  heroCard: {
    marginHorizontal: 16, marginBottom: 4,
    backgroundColor: '#222429', borderRadius: 32,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.18)',
    overflow: 'hidden',
    shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 30, shadowOffset: { width: 0, height: 15 }, elevation: 18,
  },
  heroCardHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: 'rgba(15,12,10,0.95)', padding: 20,
    borderBottomWidth: 1, borderBottomColor: 'rgba(222,126,81,0.1)',
  },
  heroCardLabel: { color: '#8A8E99', fontSize: 9, fontWeight: '700', letterSpacing: 1.2, marginBottom: 5 },
  heroCardRoute: { color: '#F7F8F8', fontSize: 20, fontWeight: '900', letterSpacing: -0.3 },
  liveIndicator: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(34,197,94,0.12)', borderWidth: 1, borderColor: 'rgba(34,197,94,0.25)', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8 },
  liveText: { color: '#22c55e', fontSize: 12, fontWeight: '700' },

  routeStop: { flexDirection: 'row', paddingHorizontal: 20 },
  routeStopLeft: { alignItems: 'center', marginRight: 16, width: 20 },
  routeDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#251F19', borderWidth: 2.5, borderColor: '#DE7E51', marginTop: 14 },
  routeDotStart: { backgroundColor: '#DE7E51' },
  routeDotEnd: { backgroundColor: '#F2D8A7', borderColor: '#F2D8A7' },
  routeLine: { flex: 1, width: 2, backgroundColor: 'rgba(222,126,81,0.25)', marginVertical: 2 },
  routeStopInfo: { paddingVertical: 14 },
  routeStopCity: { color: '#F7F8F8', fontSize: 15, fontWeight: '700' },
  routeStopType: { color: '#8A8E99', fontSize: 11, marginTop: 2 },

  heroCardFooter: {
    flexDirection: 'row',
    backgroundColor: 'rgba(15,12,10,0.95)',
    borderTopWidth: 1, borderTopColor: 'rgba(222,126,81,0.1)',
    padding: 20,
  },
  heroCardStat: { flex: 1, alignItems: 'center' },
  heroCardStatLabel: { color: '#8A8E99', fontSize: 9, fontWeight: '700', letterSpacing: 1, marginBottom: 5 },
  heroCardStatValue: { fontSize: 17, fontWeight: '900' },

  /* ── Ticker ── */
  ticker: { overflow: 'hidden', borderTopWidth: 1, borderBottomWidth: 1, borderColor: 'rgba(222,126,81,0.1)', backgroundColor: 'rgba(34,36,41,0.5)', paddingVertical: 14, marginTop: 4 },
  tickerInner: { flexDirection: 'row', width: SCREEN_W * 5 },
  tickerItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20 },
  tickerDot: { color: '#DE7E51', fontSize: 6 },
  tickerCity: { color: '#8A8E99', fontSize: 13, fontWeight: '600', whiteSpace: 'nowrap' } as any,

  /* ── Sections ── */
  section: { paddingHorizontal: 20, paddingVertical: 44 },
  sectionAlt: { backgroundColor: 'rgba(34,36,41,0.35)', borderTopWidth: 1, borderBottomWidth: 1, borderColor: 'rgba(222,126,81,0.08)', paddingHorizontal: 20, paddingVertical: 44 },
  sectionEyebrow: { color: '#DE7E51', fontSize: 10, fontWeight: '800', letterSpacing: 1.8, marginBottom: 14 },
  sectionTitle: { fontSize: 32, fontWeight: '900', color: '#F7F8F8', letterSpacing: -0.8, lineHeight: 38, marginBottom: 12 },
  sectionTitleAccent: { color: '#DE7E51' },
  sectionBody: { color: '#8A8E99', fontSize: 14, lineHeight: 22, marginBottom: 28 },

  /* ── Features ── */
  featuresGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  featureCard: {
    width: (CARD_W - 14) / 2,
    backgroundColor: '#222429', borderRadius: 24, padding: 20,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.12)',
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 6,
  },
  featureIconBadge: {
    width: 52, height: 52, borderRadius: 18,
    backgroundColor: 'rgba(222,126,81,0.08)', borderWidth: 1, borderColor: 'rgba(222,126,81,0.15)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
  },
  featureIcon: { fontSize: 26 },
  featureTitle: { color: '#F7F8F8', fontSize: 14, fontWeight: '800', marginBottom: 8, lineHeight: 19 },
  featureDesc: { color: '#8A8E99', fontSize: 12, lineHeight: 18 },

  /* ── Steps ── */
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 28, position: 'relative' },
  stepIconCircle: {
    width: 54, height: 54, borderRadius: 20, flexShrink: 0,
    backgroundColor: 'rgba(222,126,81,0.08)', borderWidth: 2, borderColor: 'rgba(222,126,81,0.25)',
    alignItems: 'center', justifyContent: 'center', marginRight: 18,
  },
  stepIconCircleActive: { backgroundColor: '#DE7E51', borderColor: '#DE7E51', shadowColor: '#DE7E51', shadowOpacity: 0.45, shadowRadius: 16, elevation: 10 },
  stepIcon: { fontSize: 24 },
  stepContent: { flex: 1, paddingTop: 4 },
  stepNumRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  stepNum: { color: '#DE7E51', fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  stepTitle: { color: '#F7F8F8', fontSize: 16, fontWeight: '800' },
  stepDesc: { color: '#8A8E99', fontSize: 13, lineHeight: 20 },
  stepConnector: { position: 'absolute', left: 26, top: 58, width: 2, height: 20, backgroundColor: 'rgba(222,126,81,0.2)', borderRadius: 1 },

  /* ── Trust ── */
  trustList: { gap: 12, marginBottom: 24 },
  trustRow: {
    flexDirection: 'row', alignItems: 'center', gap: 16,
    borderRadius: 18, padding: 16, borderWidth: 1,
  },
  trustIcon: { fontSize: 22 },
  trustText: { color: '#F7F8F8', fontSize: 14, fontWeight: '500', flex: 1 },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statCard: {
    flex: 1, minWidth: (CARD_W - 12) / 2,
    backgroundColor: '#222429', borderRadius: 22, padding: 22,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.12)',
    alignItems: 'center',
  },
  statValue: { color: '#DE7E51', fontSize: 26, fontWeight: '900', marginBottom: 6 },
  statLabel: { color: '#8A8E99', fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },

  /* ── Testimonials ── */
  testimonialCard: {
    backgroundColor: '#222429', borderRadius: 26, padding: 24,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.12)', marginBottom: 16,
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 6,
  },
  testimonialQuote: { color: '#DE7E51', fontSize: 44, lineHeight: 40, fontWeight: '900', opacity: 0.4, marginBottom: -4 },
  testimonialText: { color: '#F7F8F8', fontSize: 14, lineHeight: 22, marginBottom: 20 },
  testimonialFooter: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  testimonialAvatar: {
    width: 40, height: 40, borderRadius: 14,
    backgroundColor: 'rgba(222,126,81,0.12)', borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.25)',
    alignItems: 'center', justifyContent: 'center',
  },
  testimonialAvatarText: { fontSize: 20 },
  testimonialInfo: { flex: 1 },
  testimonialName: { color: '#F7F8F8', fontSize: 13, fontWeight: '700' },
  testimonialCity: { color: '#8A8E99', fontSize: 11, marginTop: 2 },
  trustBadge: {
    backgroundColor: 'rgba(222,126,81,0.1)', borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: 'rgba(222,126,81,0.25)',
  },
  trustBadgeText: { color: '#DE7E51', fontSize: 12, fontWeight: '700' },

  /* ── CTA Section ── */
  ctaSection: {
    marginHorizontal: 16, marginVertical: 32,
    backgroundColor: 'rgba(222,126,81,0.06)',
    borderRadius: 40, padding: 36,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.22)',
    alignItems: 'center', overflow: 'hidden',
    shadowColor: '#DE7E51', shadowOpacity: 0.1, shadowRadius: 30, elevation: 10,
  },
  ctaGlow1: { position: 'absolute', width: 250, height: 250, borderRadius: 125, backgroundColor: '#DE7E51', top: -80, left: -60, opacity: 0.07 },
  ctaGlow2: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: '#F2D8A7', bottom: -60, right: -50, opacity: 0.06 },
  ctaSectionEyebrow: { color: '#DE7E51', fontSize: 10, fontWeight: '800', letterSpacing: 1.8, marginBottom: 14 },
  ctaSectionTitle: { fontSize: 30, fontWeight: '900', color: '#F7F8F8', letterSpacing: -0.8, textAlign: 'center', marginBottom: 12 },
  ctaSectionBody: { color: '#8A8E99', fontSize: 14, lineHeight: 22, textAlign: 'center', marginBottom: 28 },
  ctaMainBtn: {
    width: '100%', backgroundColor: '#DE7E51', borderRadius: 20, paddingVertical: 20,
    alignItems: 'center', marginBottom: 16,
    shadowColor: '#DE7E51', shadowOpacity: 0.5, shadowRadius: 24, shadowOffset: { width: 0, height: 10 }, elevation: 14,
  },
  ctaMainBtnText: { color: '#F7F8F8', fontSize: 17, fontWeight: '800', letterSpacing: 0.3 },
  ctaSignIn: { paddingVertical: 8 },
  ctaSignInText: { color: '#8A8E99', fontSize: 14 },

  /* ── Footer ── */
  footer: {
    paddingHorizontal: 20, paddingTop: 40, paddingBottom: 48,
    borderTopWidth: 1, borderTopColor: 'rgba(222,126,81,0.1)',
    alignItems: 'center', gap: 10,
  },
  footerLogo: { fontSize: 22, fontWeight: '900', color: '#F7F8F8' },
  footerTagline: { color: '#8A8E99', fontSize: 13, textAlign: 'center', lineHeight: 20 },
  footerCopy: { color: '#4A3E38', fontSize: 11, marginTop: 8 },
})
