import React, { useEffect, useRef, useState } from 'react'
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, Alert, Animated, Easing, StatusBar
} from 'react-native'
import api from '../services/api'

type Notification = {
  id: string
  user_id: string
  type: string
  message: string
  related_id: string | null
  is_read: boolean
  created_at: string
}

function getIcon(type: string) {
  switch (type) {
    case 'new_message': return '💬'
    case 'booking_request': return '📅'
    case 'booking_status': return '✅'
    default: return '🔔'
  }
}

function NotificationCard({
  item,
  index,
  onPress,
  onMarkRead,
}: {
  item: Notification
  index: number
  onPress: () => void
  onMarkRead: () => void
}) {
  const slideAnim = useRef(new Animated.Value(30)).current
  const fadeAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, delay: index * 60, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 400, delay: index * 60, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start()
  }, [])

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <TouchableOpacity
        style={[styles.card, !item.is_read && styles.cardUnread]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        {/* Unread bar */}
        {!item.is_read && <View style={styles.unreadBar} />}

        <View style={[styles.iconCircle, !item.is_read && styles.iconCircleUnread]}>
          <Text style={styles.iconText}>{getIcon(item.type)}</Text>
        </View>

        <View style={styles.cardBody}>
          <Text style={[styles.message, !item.is_read && styles.messageUnread]}>
            {item.message}
          </Text>
          <Text style={styles.time}>
            🕒 {new Date(item.created_at).toLocaleString(undefined, {
              month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
            })}
          </Text>
        </View>

        {!item.is_read && (
          <TouchableOpacity onPress={onMarkRead} style={styles.readBtn} activeOpacity={0.7}>
            <Text style={styles.readBtnText}>✓</Text>
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    </Animated.View>
  )
}

export default function NotificationsScreen({ navigation }: any) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  const headerFade = useRef(new Animated.Value(0)).current
  const headerSlide = useRef(new Animated.Value(-20)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerFade, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(headerSlide, { toValue: 0, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start()
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/api/notifications')
      setNotifications(res.data.notifications || [])
    } catch {
      Alert.alert('Error', 'Failed to load notifications.')
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (id: string) => {
    try {
      await api.patch(`/api/notifications/${id}/read`)
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
    } catch {
      Alert.alert('Error', 'Failed to mark as read.')
    }
  }

  const markAllAsRead = async () => {
    try {
      await api.patch('/api/notifications/read-all')
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
    } catch {
      Alert.alert('Error', 'Failed to mark all as read.')
    }
  }

  const handlePress = async (item: Notification) => {
    if (!item.is_read) await markAsRead(item.id)
    if (item.type === 'new_message' && item.related_id) {
      navigation.navigate('Chat', { bookingId: item.related_id })
    } else if ((item.type === 'booking_request' || item.type === 'booking_status') && item.related_id) {
      navigation.navigate('MyBookings')
    }
  }

  const hasUnread = notifications.some(n => !n.is_read)

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#18191C" />
      <View style={styles.glow1} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Animated.View style={[styles.header, { opacity: headerFade, transform: [{ translateY: headerSlide }] }]}>
          <View style={styles.headerRow}>
            <Text style={styles.headerTitle}>🔔 Notifications</Text>
            {hasUnread && (
              <TouchableOpacity onPress={markAllAsRead} style={styles.markAllBtn} activeOpacity={0.8}>
                <Text style={styles.markAllText}>✓ Mark all read</Text>
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.headerSub}>
            {notifications.length === 0
              ? 'All quiet here'
              : `${notifications.filter(n => !n.is_read).length} unread`}
          </Text>
        </Animated.View>

        {/* Loading spinner */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading…</Text>
          </View>
        ) : notifications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyTitle}>You're all caught up!</Text>
            <Text style={styles.emptySub}>No new notifications at this time.</Text>
          </View>
        ) : (
          notifications.map((item, i) => (
            <NotificationCard
              key={item.id}
              item={item}
              index={i}
              onPress={() => handlePress(item)}
              onMarkRead={() => markAsRead(item.id)}
            />
          ))
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#18191C' },
  glow1: {
    position: 'absolute', width: 300, height: 300, borderRadius: 150,
    backgroundColor: '#DE7E51', top: -80, right: -80, opacity: 0.07,
  },

  scroll: { flex: 1 },
  content: { paddingHorizontal: 16 },

  header: {
    paddingTop: 60, paddingBottom: 24,
  },
  headerRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6,
  },
  headerTitle: { fontSize: 26, fontWeight: '900', color: '#F7F8F8', letterSpacing: -0.3 },
  headerSub: { color: '#8A8E99', fontSize: 13, fontWeight: '500' },
  markAllBtn: {
    backgroundColor: 'rgba(222,126,81,0.1)',
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.25)',
    borderRadius: 14, paddingHorizontal: 14, paddingVertical: 8,
  },
  markAllText: { color: '#DE7E51', fontSize: 12, fontWeight: '700' },

  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  loadingText: { color: '#8A8E99', fontSize: 15 },

  emptyContainer: {
    alignItems: 'center', paddingTop: 80,
    backgroundColor: 'rgba(34,36,41,0.5)',
    borderRadius: 28, margin: 4, padding: 40,
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.1)',
  },
  emptyIcon: { fontSize: 52, marginBottom: 16, opacity: 0.5 },
  emptyTitle: { color: '#F7F8F8', fontSize: 20, fontWeight: '800', marginBottom: 8 },
  emptySub: { color: '#8A8E99', fontSize: 14, textAlign: 'center' },

  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#222429',
    borderRadius: 22, padding: 18, marginBottom: 12,
    borderWidth: 1.5, borderColor: 'rgba(222,126,81,0.08)',
    overflow: 'hidden', position: 'relative',
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  cardUnread: {
    borderColor: 'rgba(222,126,81,0.28)',
    backgroundColor: 'rgba(222,126,81,0.06)',
    shadowColor: '#DE7E51', shadowOpacity: 0.1, shadowRadius: 16,
  },
  unreadBar: {
    position: 'absolute', left: 0, top: 0, bottom: 0, width: 4,
    backgroundColor: '#DE7E51',
    shadowColor: '#DE7E51', shadowOpacity: 0.7, shadowRadius: 6,
  },
  iconCircle: {
    width: 48, height: 48, borderRadius: 16, marginRight: 14,
    backgroundColor: 'rgba(255,255,255,0.03)',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  iconCircleUnread: { backgroundColor: 'rgba(222,126,81,0.12)' },
  iconText: { fontSize: 22 },

  cardBody: { flex: 1 },
  message: { color: '#C8C0BB', fontSize: 14, fontWeight: '500', lineHeight: 20, marginBottom: 5 },
  messageUnread: { color: '#F7F8F8', fontWeight: '700' },
  time: { color: '#6B5E56', fontSize: 12 },

  readBtn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.15)',
  },
  readBtnText: { color: '#8A8E99', fontSize: 16, fontWeight: '700' },
})
