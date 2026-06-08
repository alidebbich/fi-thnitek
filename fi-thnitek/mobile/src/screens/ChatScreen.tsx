import React, { useEffect, useState, useRef } from 'react'
import {
  View, Text, TextInput, TouchableOpacity,
  FlatList, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator
} from 'react-native'
import { io } from 'socket.io-client'
import api, { SOCKET_URL } from '../services/api'
import { useAuth } from '../context/AuthContext'

interface Message {
  sender_id: string
  sender_name: string
  content: string
  created_at: string
}

export default function ChatScreen({ route, navigation }: any) {
  const { booking_id, driver_name } = route.params
  const { user } = useAuth()
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [connected, setConnected] = useState(false)
  const [sending, setSending] = useState(false)
  const flatListRef = useRef<FlatList>(null)
  const socketRef = useRef<any>(null)

  useEffect(() => {
    api.get(`/api/messages/${booking_id}`)
      .then(res => { setMessages(res.data.messages || []); setLoading(false) })
      .catch(() => setLoading(false))

    socketRef.current = io(SOCKET_URL)
    socketRef.current.on('connect', () => {
      setConnected(true)
      socketRef.current.emit('join_booking', booking_id)
    })
    socketRef.current.on('disconnect', () => setConnected(false))
    socketRef.current.on('receive_message', (msg: Message) => {
      setMessages(prev => [...prev, msg])
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 80)
    })

    return () => socketRef.current?.disconnect()
  }, [])

  const sendMessage = async () => {
    if (!text.trim() || sending || !user) return
    const content = text.trim()
    setText('')
    setSending(true)

    const msg: Message = {
      sender_id: user.id,
      sender_name: user.full_name,
      content,
      created_at: new Date().toISOString(),
    }

    // Optimistic
    setMessages(prev => [...prev, msg])
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 80)

    try {
      await api.post('/api/messages', { booking_id, content })
      socketRef.current?.emit('send_message', { ...msg, booking_id })
    } catch {
      // noop
    }
    setSending(false)
  }

  const renderMessage = ({ item }: { item: Message }) => {
    const isMe = item.sender_id === user?.id
    const time = new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    return (
      <View style={[styles.msgRow, isMe ? styles.msgRowMe : styles.msgRowOther]}>
        {!isMe && <Text style={styles.senderName}>{item.sender_name}</Text>}
        <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleOther]}>
          <Text style={styles.bubbleText}>{item.content}</Text>
        </View>
        <Text style={[styles.time, isMe ? styles.timeMe : styles.timeOther]}>{time}</Text>
      </View>
    )
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerAvatar}>
          <Text style={styles.headerAvatarText}>{driver_name?.[0]?.toUpperCase()}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>{driver_name}</Text>
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: connected ? '#22c55e' : '#6b7280' }]} />
            <Text style={styles.statusText}>{connected ? 'Connected' : 'Connecting…'}</Text>
          </View>
        </View>
      </View>

      {/* Messages */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#DE7E51" />
          <Text style={styles.loadingText}>Loading messages…</Text>
        </View>
      ) : messages.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>💬</Text>
          <Text style={styles.emptyTitle}>No messages yet</Text>
          <Text style={styles.emptySubtitle}>Say hello to start the conversation!</Text>
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(_, i) => i.toString()}
          renderItem={renderMessage}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />
      )}

      {/* Input */}
      <View style={styles.inputArea}>
        <TextInput
          style={styles.input}
          placeholder="Type a message…"
          placeholderTextColor="#8A8E99"
          value={text}
          onChangeText={setText}
          multiline
          maxLength={1000}
        />
        <TouchableOpacity
          style={[styles.sendBtn, { opacity: text.trim() ? 1 : 0.4 }]}
          onPress={sendMessage}
          disabled={!text.trim() || sending}
        >
          {sending
            ? <ActivityIndicator size="small" color="#F7F8F8" />
            : <Text style={styles.sendBtnText}>➤</Text>
          }
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#18191C' },

  // Header
  header: {
    backgroundColor: '#222429',
    paddingTop: 56,
    paddingBottom: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(222,126,81,0.15)',
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 14,
    backgroundColor: 'rgba(222,126,81,0.1)',
    borderWidth: 1, borderColor: 'rgba(222,126,81,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  backBtnText: { color: '#DE7E51', fontSize: 20, fontWeight: '700' },
  headerAvatar: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: 'rgba(222,126,81,0.18)',
    borderWidth: 2, borderColor: 'rgba(222,126,81,0.35)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerAvatarText: { color: '#DE7E51', fontSize: 18, fontWeight: '900' },
  headerInfo: { flex: 1 },
  headerName: { color: '#F7F8F8', fontSize: 16, fontWeight: '700', marginBottom: 4 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { color: '#8A8E99', fontSize: 12 },

  // Loading / Empty
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  loadingText: { color: '#8A8E99', fontSize: 14 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  emptyEmoji: { fontSize: 56, marginBottom: 8 },
  emptyTitle: { color: '#F7F8F8', fontSize: 18, fontWeight: '700' },
  emptySubtitle: { color: '#8A8E99', fontSize: 14 },

  // Messages
  messagesList: { padding: 20, gap: 14, flexGrow: 1 },
  msgRow: { marginBottom: 4 },
  msgRowMe: { alignItems: 'flex-end' },
  msgRowOther: { alignItems: 'flex-start' },
  senderName: { color: '#8A8E99', fontSize: 11, fontWeight: '600', marginBottom: 4, marginLeft: 4 },
  bubble: { maxWidth: '75%', borderRadius: 20, paddingHorizontal: 18, paddingVertical: 13 },
  bubbleMe: { backgroundColor: '#DE7E51', borderBottomRightRadius: 5 },
  bubbleOther: { backgroundColor: '#222429', borderBottomLeftRadius: 5, borderWidth: 1, borderColor: 'rgba(222,126,81,0.15)' },
  bubbleText: { color: '#F7F8F8', fontSize: 15, lineHeight: 22 },
  time: { fontSize: 10, marginTop: 4, color: '#4b5563' },
  timeMe: { marginRight: 4 },
  timeOther: { marginLeft: 4 },

  // Input
  inputArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
    padding: 16,
    backgroundColor: '#222429',
    borderTopWidth: 1,
    borderTopColor: 'rgba(222,126,81,0.12)',
  },
  input: {
    flex: 1,
    backgroundColor: '#18191C',
    color: '#F7F8F8',
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 13,
    fontSize: 15,
    maxHeight: 120,
    borderWidth: 1.5,
    borderColor: 'rgba(222,126,81,0.2)',
    fontWeight: '400',
  },
  sendBtn: {
    width: 50, height: 50, borderRadius: 16,
    backgroundColor: '#DE7E51',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#DE7E51', shadowOpacity: 0.4, shadowRadius: 14, shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  sendBtnText: { color: '#F7F8F8', fontSize: 18 },
})
