import React, { useEffect, useRef, useState } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, Alert, Animated, Easing, StatusBar, Switch, Platform
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useAuth } from '../context/AuthContext'

const PREFS_KEY = 'fi_preferences'

type Prefs = {
  notifications: boolean
  womenOnly: boolean
  noSmoking: boolean
  music: boolean
  showPhone: boolean
}

function ToggleRow({
  icon, label, description, value, onChange,
}: { icon: string; label: string; description: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={styles.toggleRow}>
      <View style={styles.toggleIcon}>
        <Text style={styles.toggleIconText}>{icon}</Text>
      </View>
      <View style={styles.toggleTextBlock}>
        <Text style={styles.toggleLabel}>{label}</Text>
        <Text style={styles.toggleDesc}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: '#251F19', true: 'rgba(222,126,81,0.4)' }}
        thumbColor={value ? '#DE7E51' : '#4A3E38'}
        ios_backgroundColor="#251F19"
        style={{ transform: [{ scale: Platform.OS === 'ios' ? 0.8 : 1 }] }}
      />
    </View>
  )
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  )
}

export default function SettingsScreen({ navigation }: any) {
  const { user, logout } = useAuth()
  const [prefs, setPrefs] = useState<Prefs>({
    notifications: true,
    womenOnly: false,
    noSmoking: true,
    music: false,
    showPhone: false,
  })
  const [deleteConfirm, setDeleteConfirm] = useState(false)

  const headerFade = useRef(new Animated.Value(0)).current
  const headerSlide = useRef(new Animated.Value(-20)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerFade, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(headerSlide, { toValue: 0, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start()
    loadPrefs()
  }, [])

  const loadPrefs = async () => {
    const saved = await AsyncStorage.getItem(PREFS_KEY)
    if (saved) setPrefs(p => ({ ...p, ...JSON.parse(saved) }))
  }

  const updatePref = async (key: keyof Prefs, value: boolean) => {
    const updated = { ...prefs, [key]: value }
    setPrefs(updated)
    await AsyncStorage.setItem(PREFS_KEY, JSON.stringify(updated))
    // Brief visual confirmation
    Animated.sequence([
      Animated.timing(headerFade, { toValue: 0.7, duration: 80, useNativeDriver: true }),
      Animated.timing(headerFade, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start()
  }

  const initials = user?.full_name
    ?.split(' ').slice(0, 2).map((n: string) => n[0]).join('').toUpperCase() ?? '?'

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ])
  }

  const handleDeleteAccount = () => {
    if (!deleteConfirm) {
      setDeleteConfirm(true)
      return
    }
    Alert.alert('Delete Account', 'This action cannot be undone. All your data will be permanently deleted.', [
      { text: 'Cancel', style: 'cancel', onPress: () => setDeleteConfirm(false) },
      { text: 'Delete', style: 'destructive', onPress: logout },
    ])
  }

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor="#18191C" />
      <View style={styles.glow1} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <Animated.View style={[styles.header, { opacity: headerFade, transform: [{ translateY: headerSlide }] }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.8}>
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.eyebrow}>ACCOUNT</Text>
          <Text style={styles.headerTitle}>Settings</Text>
          <Text style={styles.headerSub}>Manage your account and preferences</Text>
        </Animated.View>

        {/* Account card */}
        <SectionCard title="ACCOUNT">
          <View style={styles.accountRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={styles.accountInfo}>
              <Text style={styles.accountName}>{user?.full_name ?? '…'}</Text>
              {user?.phone_number && (
                <Text style={styles.accountPhone}>📱 {user.phone_number}</Text>
              )}
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedText}>✓ OTP Verified</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => navigation.navigate('Profile')}
              style={styles.viewProfileBtn}
              activeOpacity={0.8}
            >
              <Text style={styles.viewProfileText}>Profile</Text>
            </TouchableOpacity>
          </View>
        </SectionCard>

        {/* Notifications */}
        <SectionCard title="NOTIFICATIONS">
          <ToggleRow
            icon="🔔" label="Push Notifications"
            description="Receive alerts for booking updates and messages"
            value={prefs.notifications} onChange={v => updatePref('notifications', v)}
          />
        </SectionCard>

        {/* Ride Preferences */}
        <SectionCard title="RIDE PREFERENCES">
          <ToggleRow
            icon="👩" label="Women-Only Trips"
            description="Show only female-driver rides in search results"
            value={prefs.womenOnly} onChange={v => updatePref('womenOnly', v)}
          />
          <View style={styles.rowDivider} />
          <ToggleRow
            icon="🚭" label="No Smoking"
            description="Prefer smoke-free rides"
            value={prefs.noSmoking} onChange={v => updatePref('noSmoking', v)}
          />
          <View style={styles.rowDivider} />
          <ToggleRow
            icon="🎵" label="Music OK"
            description="Filter for drivers who allow music"
            value={prefs.music} onChange={v => updatePref('music', v)}
          />
        </SectionCard>

        {/* Privacy */}
        <SectionCard title="PRIVACY">
          <ToggleRow
            icon="📱" label="Show Phone to Driver"
            description="Allow confirmed drivers to see your phone number"
            value={prefs.showPhone} onChange={v => updatePref('showPhone', v)}
          />
        </SectionCard>

        {/* Appearance */}
        <SectionCard title="APPEARANCE">
          <View style={styles.toggleRow}>
            <View style={styles.toggleIcon}>
              <Text style={styles.toggleIconText}>🌙</Text>
            </View>
            <View style={styles.toggleTextBlock}>
              <Text style={styles.toggleLabel}>Dark Mode</Text>
              <Text style={styles.toggleDesc}>Premium dark theme — always on</Text>
            </View>
            <View style={styles.defaultBadge}>
              <Text style={styles.defaultBadgeText}>Default</Text>
            </View>
          </View>
        </SectionCard>

        {/* Danger zone */}
        <View style={styles.dangerCard}>
          <Text style={styles.dangerTitle}>DANGER ZONE</Text>

          <View style={styles.dangerRow}>
            <View style={styles.dangerInfo}>
              <Text style={styles.dangerLabel}>Sign out of this device</Text>
              <Text style={styles.dangerDesc}>Clears your session and returns you to login.</Text>
            </View>
            <TouchableOpacity onPress={handleSignOut} style={styles.signOutBtn} activeOpacity={0.8}>
              <Text style={styles.signOutText}>Sign Out</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.rowDivider} />

          <View style={styles.dangerRow}>
            <View style={styles.dangerInfo}>
              <Text style={styles.dangerLabel}>Delete Account</Text>
              <Text style={styles.dangerDesc}>Permanently remove your account and all data.</Text>
            </View>
            <TouchableOpacity
              onPress={handleDeleteAccount}
              style={[styles.deleteBtn, deleteConfirm && styles.deleteBtnActive]}
              activeOpacity={0.8}
            >
              <Text style={styles.deleteText}>
                {deleteConfirm ? 'Confirm' : 'Delete'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#18191C' },
  glow1: {
    position: 'absolute', width: 350, height: 350, borderRadius: 175,
    backgroundColor: '#DE7E51', top: -120, left: -100, opacity: 0.06,
  },

  scroll: { flex: 1 },
  content: { paddingHorizontal: 16 },

  header: { paddingTop: 20, paddingBottom: 28 },
  backBtn: { alignSelf: 'flex-start', paddingVertical: 8, paddingRight: 16, marginBottom: 12 },
  backBtnText: { color: '#8A8E99', fontSize: 14, fontWeight: '600' },
  eyebrow: { color: '#DE7E51', fontSize: 11, fontWeight: '700', letterSpacing: 1.2, marginBottom: 8 },
  headerTitle: { fontSize: 34, fontWeight: '900', color: '#F7F8F8', letterSpacing: -0.5, marginBottom: 6 },
  headerSub: { color: '#8A8E99', fontSize: 15 },

  sectionCard: {
    backgroundColor: '#222429',
    borderRadius: 24, padding: 20, marginBottom: 14,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.12)',
    shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 20, shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  sectionTitle: {
    color: '#DE7E51', fontSize: 10, fontWeight: '800',
    letterSpacing: 1.2, marginBottom: 16,
  },

  accountRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: {
    width: 56, height: 56, borderRadius: 18, flexShrink: 0,
    backgroundColor: '#DE7E51',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#F7F8F8', fontSize: 20, fontWeight: '900' },
  accountInfo: { flex: 1 },
  accountName: { color: '#F7F8F8', fontSize: 16, fontWeight: '700', marginBottom: 4 },
  accountPhone: { color: '#8A8E99', fontSize: 13, marginBottom: 6 },
  verifiedBadge: {
    backgroundColor: 'rgba(34,197,94,0.1)',
    borderWidth: 1, borderColor: 'rgba(34,197,94,0.25)',
    borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  verifiedText: { color: '#22c55e', fontSize: 10, fontWeight: '700' },
  viewProfileBtn: {
    backgroundColor: 'rgba(222,126,81,0.08)',
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.2)',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10,
  },
  viewProfileText: { color: '#DE7E51', fontSize: 13, fontWeight: '600' },

  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  toggleIcon: {
    width: 42, height: 42, borderRadius: 14,
    backgroundColor: 'rgba(222,126,81,0.08)',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  toggleIconText: { fontSize: 20 },
  toggleTextBlock: { flex: 1 },
  toggleLabel: { color: '#F7F8F8', fontSize: 14, fontWeight: '600', marginBottom: 3 },
  toggleDesc: { color: '#8A8E99', fontSize: 12, lineHeight: 16 },

  defaultBadge: {
    backgroundColor: 'rgba(222,126,81,0.1)',
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.25)',
    borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4,
  },
  defaultBadgeText: { color: '#DE7E51', fontSize: 11, fontWeight: '700' },

  rowDivider: { height: 1, backgroundColor: 'rgba(222,126,81,0.08)', marginVertical: 14 },

  dangerCard: {
    backgroundColor: 'rgba(222,126,81,0.04)',
    borderRadius: 24, padding: 20, marginBottom: 14,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.2)',
  },
  dangerTitle: { color: '#DE7E51', fontSize: 10, fontWeight: '800', letterSpacing: 1.2, marginBottom: 16 },
  dangerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  dangerInfo: { flex: 1 },
  dangerLabel: { color: '#F7F8F8', fontSize: 14, fontWeight: '600', marginBottom: 3 },
  dangerDesc: { color: '#8A8E99', fontSize: 12, lineHeight: 16 },

  signOutBtn: {
    backgroundColor: 'rgba(222,126,81,0.1)',
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.3)',
    borderRadius: 12, paddingHorizontal: 16, paddingVertical: 10, flexShrink: 0,
  },
  signOutText: { color: '#DE7E51', fontSize: 13, fontWeight: '700' },

  deleteBtn: {
    backgroundColor: 'rgba(239,68,68,0.1)',
    borderWidth: 1, borderColor: 'rgba(239,68,68,0.25)',
    borderRadius: 12, paddingHorizontal: 16, paddingVertical: 10, flexShrink: 0,
  },
  deleteBtnActive: {
    backgroundColor: '#ef4444',
    borderColor: '#ef4444',
  },
  deleteText: { color: '#ef4444', fontSize: 13, fontWeight: '700' },
})
