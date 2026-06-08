import React, { useEffect, useRef } from 'react'
import { View, Text, ActivityIndicator, StyleSheet, Animated, Easing } from 'react-native'

interface LoadingScreenProps {
  message?: string
}

export default function LoadingScreen({ message = 'Loading…' }: LoadingScreenProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current
  const scaleAnim = useRef(new Animated.Value(0.9)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 10 }),
    ]).start()
  }, [])

  return (
    <View style={styles.root}>
      <View style={styles.glow} />
      <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
        <View style={styles.logoRow}>
          <Text style={styles.logo}>🚗 Fi <Text style={styles.logoAccent}>Thnitek</Text></Text>
        </View>
        <ActivityIndicator size="large" color="#DE7E51" style={styles.spinner} />
        <Text style={styles.message}>{message}</Text>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1, backgroundColor: '#18191C',
    alignItems: 'center', justifyContent: 'center',
  },
  glow: {
    position: 'absolute', width: 300, height: 300, borderRadius: 150,
    backgroundColor: '#DE7E51', opacity: 0.06,
    top: -80, right: -80,
  },
  card: {
    backgroundColor: '#222429', borderRadius: 32, padding: 40,
    alignItems: 'center', borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.15)',
    shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 30,
    shadowOffset: { width: 0, height: 15 }, elevation: 16,
    minWidth: 200,
  },
  logoRow: { marginBottom: 28 },
  logo: { fontSize: 24, fontWeight: '900', color: '#F7F8F8' },
  logoAccent: { color: '#DE7E51' },
  spinner: { marginBottom: 18 },
  message: { color: '#8A8E99', fontSize: 14, fontWeight: '500' },
})
