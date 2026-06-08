import React, { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert, ActivityIndicator, Modal
} from 'react-native'
import api from '../services/api'

const governorates = [
  'Tunis', 'Sfax', 'Sousse', 'Bizerte', 'Nabeul', 'Monastir', 'Mahdia', 'Kairouan',
  'Gabès', 'Ariana', 'Ben Arous', 'Manouba', 'Zaghouan', 'Siliana', 'Le Kef', 'Jendouba',
  'Béja', 'Gafsa', 'Sidi Bouzid', 'Kasserine', 'Tozeur', 'Kebili', 'Tataouine', 'Médenine'
]

export default function PostTripScreen() {
  const [form, setForm] = useState({
    from_city: '', to_city: '',
    available_seats: '3', price_per_seat: '',
    meeting_point: '', smoking: false, music: true, women_only: false
  })
  const [selectedDay, setSelectedDay] = useState(0)
  const [selectedHour, setSelectedHour] = useState(7)
  const [selectedMinute, setSelectedMinute] = useState(0)
  const [showTimePicker, setShowTimePicker] = useState(false)
  const [loading, setLoading] = useState(false)
  const [cityModal, setCityModal] = useState<'from' | 'to' | null>(null)

  const update = (key: string, value: any) => setForm(prev => ({ ...prev, [key]: value }))

  const selectCity = (city: string) => {
    if (cityModal === 'from') {
      update('from_city', city)
      if (city === form.to_city) update('to_city', '')
    } else {
      update('to_city', city)
    }
    setCityModal(null)
  }

  const availableDestinations = governorates.filter(city => city !== form.from_city)

  const incrementSeats = () => {
    const current = Math.max(1, Number(form.available_seats) || 1)
    update('available_seats', String(Math.min(8, current + 1)))
  }

  const decrementSeats = () => {
    const current = Math.max(1, Number(form.available_seats) || 1)
    update('available_seats', String(Math.max(1, current - 1)))
  }

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return d
  })

  const hours = Array.from({ length: 24 }, (_, i) => i)
  const minutes = [0, 15, 30, 45]

  const postTrip = async () => {
    if (!form.from_city || !form.to_city || !form.price_per_seat) {
      return Alert.alert('Complete all fields', 'Please fill all required information')
    }
    const date = days[selectedDay]
    const departure_time = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}T${String(selectedHour).padStart(2, '0')}:${String(selectedMinute).padStart(2, '0')}:00`

    setLoading(true)
    try {
      await api.post('/api/trips', {
        from_city: form.from_city,
        to_city: form.to_city,
        departure_time,
        available_seats: parseInt(form.available_seats),
        price_per_seat: parseFloat(form.price_per_seat),
        meeting_point: form.meeting_point,
        waypoints: [],
        trip_type: 'one_off',
        preferences: {
          smoking: form.smoking,
          music: form.music,
          women_only: form.women_only
        }
      })
      Alert.alert('🎉 Trip Posted!', 'Your trip is now visible to passengers.')
      setForm({
        from_city: '', to_city: '',
        available_seats: '3', price_per_seat: '',
        meeting_point: '', smoking: false, music: true, women_only: false
      })
      setSelectedDay(0)
      setSelectedHour(7)
      setSelectedMinute(0)
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Could not post trip')
    }
    setLoading(false)
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.heroSection}>
        <Text style={styles.logo}>Fi Thnitek</Text>
        <Text style={styles.welcome}>Post Your Ride</Text>
        <Text style={styles.heroText}>Help others find a ride and earn TND along the way.</Text>
      </View>

      <View style={styles.formCard}>
        <Text style={styles.sectionTitle}>Route</Text>

        <Text style={styles.fieldLabel}>DEPARTURE CITY</Text>
        <TouchableOpacity style={styles.selector} onPress={() => setCityModal('from')}>
          <Text style={[styles.selectorText, !form.from_city && styles.emptyText]}>
            {form.from_city || 'Choose departure'}
          </Text>
          <Text style={styles.selectorArrow}>▼</Text>
        </TouchableOpacity>

        <Text style={styles.fieldLabel}>DESTINATION CITY</Text>
        <TouchableOpacity style={styles.selector} onPress={() => setCityModal('to')}>
          <Text style={[styles.selectorText, !form.to_city && styles.emptyText]}>
            {form.to_city || 'Choose destination'}
          </Text>
          <Text style={styles.selectorArrow}>▼</Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Trip Details</Text>

        {/* DATE — horizontal scroll cards */}
        <Text style={styles.fieldLabel}>📅 DEPARTURE DATE</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dayScroll}>
          {days.map((day, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.dayCard, selectedDay === index && styles.dayCardSelected]}
              onPress={() => setSelectedDay(index)}>
              <Text style={[styles.dayName, selectedDay === index && styles.dayTextSelected]}>
                {day.toLocaleDateString('en-GB', { weekday: 'short' })}
              </Text>
              <Text style={[styles.dayNum, selectedDay === index && styles.dayTextSelected]}>
                {day.getDate()}
              </Text>
              <Text style={[styles.dayMonth, selectedDay === index && styles.dayTextSelected]}>
                {day.toLocaleDateString('en-GB', { month: 'short' })}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* TIME */}
        <Text style={styles.fieldLabel}>🕐 DEPARTURE TIME</Text>
        <TouchableOpacity style={styles.selector} onPress={() => setShowTimePicker(true)}>
          <Text style={styles.selectorText}>
            {String(selectedHour).padStart(2, '0')}:{String(selectedMinute).padStart(2, '0')}
          </Text>
          <Text style={styles.selectorArrow}>🕐</Text>
        </TouchableOpacity>

        <Text style={styles.fieldLabel}>MEETING POINT</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Kiosque Agil, Tunis"
          placeholderTextColor="#8A8E99"
          value={form.meeting_point}
          onChangeText={(v) => update('meeting_point', v)}
        />

        <Text style={styles.sectionTitle}>Pricing & Seats</Text>

        <Text style={styles.fieldLabel}>AVAILABLE SEATS</Text>
        <View style={styles.counterRow}>
          <TouchableOpacity style={styles.counterButton} onPress={decrementSeats}>
            <Text style={styles.counterSymbol}>−</Text>
          </TouchableOpacity>
          <View style={styles.counterDisplay}>
            <Text style={styles.counterValue}>{form.available_seats}</Text>
          </View>
          <TouchableOpacity style={styles.counterButton} onPress={incrementSeats}>
            <Text style={styles.counterSymbol}>+</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.fieldLabel}>PRICE PER SEAT (TND)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 4.500"
          placeholderTextColor="#8A8E99"
          value={form.price_per_seat}
          onChangeText={(v) => update('price_per_seat', v)}
          keyboardType="decimal-pad"
        />

        <View style={styles.preferencesCard}>
          <Text style={styles.sectionTitle}>Trip Preferences</Text>
          {[
            { label: '🚭 No Smoking', key: 'smoking' },
            { label: '🎵 Music', key: 'music' },
            { label: '👩 Women Only', key: 'women_only' },
          ].map(({ label, key }) => (
            <TouchableOpacity key={key} style={styles.toggle}
              onPress={() => update(key, !(form as any)[key])}>
              <Text style={styles.toggleLabel}>{label}</Text>
              <View style={(form as any)[key] ? styles.toggleOn : styles.toggleOff}>
                <Text style={styles.toggleText}>{(form as any)[key] ? 'ON' : 'OFF'}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.postBtn} onPress={postTrip} disabled={loading}>
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.postBtnText}>Post Your Ride 🚀</Text>}
        </TouchableOpacity>
      </View>

      {/* City Modal */}
      <Modal visible={cityModal !== null} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {cityModal === 'from' ? 'Choose departure city' : 'Choose destination city'}
            </Text>
            <ScrollView style={styles.modalList}>
              {(cityModal === 'from' ? governorates : availableDestinations).map(city => (
                <TouchableOpacity key={city} style={styles.cityRow} onPress={() => selectCity(city)}>
                  <Text style={styles.cityText}>{city}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.modalClose} onPress={() => setCityModal(null)}>
              <Text style={styles.modalCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Time Picker Modal */}
      <Modal visible={showTimePicker} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Select departure time</Text>
            <View style={styles.timePickerRow}>
              {/* Hours */}
              <View style={styles.timeColumn}>
                <Text style={styles.timeColumnLabel}>Hour</Text>
                <ScrollView style={styles.timeScroll} showsVerticalScrollIndicator={false}>
                  {hours.map(h => (
                    <TouchableOpacity
                      key={h}
                      style={[styles.timeItem, selectedHour === h && styles.timeItemSelected]}
                      onPress={() => setSelectedHour(h)}>
                      <Text style={[styles.timeItemText, selectedHour === h && styles.timeItemTextSelected]}>
                        {String(h).padStart(2, '0')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              <Text style={styles.timeSeparator}>:</Text>
              {/* Minutes */}
              <View style={styles.timeColumn}>
                <Text style={styles.timeColumnLabel}>Min</Text>
                <ScrollView style={styles.timeScroll} showsVerticalScrollIndicator={false}>
                  {minutes.map(m => (
                    <TouchableOpacity
                      key={m}
                      style={[styles.timeItem, selectedMinute === m && styles.timeItemSelected]}
                      onPress={() => setSelectedMinute(m)}>
                      <Text style={[styles.timeItemText, selectedMinute === m && styles.timeItemTextSelected]}>
                        {String(m).padStart(2, '0')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>
            <TouchableOpacity style={styles.modalClose} onPress={() => setShowTimePicker(false)}>
              <Text style={styles.modalCloseText}>Confirm ✓</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#18191C' },
  content: { paddingBottom: 32 },
  heroSection: { padding: 24, paddingTop: 54, backgroundColor: '#222429', borderBottomLeftRadius: 32, borderBottomRightRadius: 32, borderBottomWidth: 1, borderBottomColor: 'rgba(222, 126, 81, 0.1)' },
  logo: { fontSize: 32, fontWeight: '900', color: '#F7F8F8', letterSpacing: 0.5 },
  welcome: { fontSize: 18, color: '#DE7E51', marginTop: 10, fontWeight: '700' },
  heroText: { fontSize: 14, color: '#8A8E99', marginTop: 12, lineHeight: 22 },
  formCard: { margin: 16, backgroundColor: '#222429', borderRadius: 28, padding: 24, borderWidth: 1.5, borderColor: 'rgba(222, 126, 81, 0.1)' },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#F7F8F8', marginTop: 20, marginBottom: 14, letterSpacing: 0.3 },
  fieldLabel: { color: '#8A8E99', fontSize: 11, marginBottom: 10, fontWeight: '600', letterSpacing: 0.8 },
  selector: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 16, borderRadius: 16, backgroundColor: '#251F19', borderWidth: 1.5, borderColor: 'rgba(222, 126, 81, 0.15)', marginBottom: 14 },
  selectorText: { color: '#F7F8F8', fontSize: 16, fontWeight: '500' },
  emptyText: { color: '#8A8E99' },
  selectorArrow: { color: '#8A8E99', fontSize: 14 },
  input: { backgroundColor: '#251F19', color: '#F7F8F8', borderRadius: 14, padding: 16, fontSize: 15, borderWidth: 1.5, borderColor: 'rgba(222, 126, 81, 0.15)', fontWeight: '500', marginBottom: 14 },
  // Date picker
  dayScroll: { marginBottom: 14 },
  dayCard: { width: 64, height: 84, borderRadius: 16, backgroundColor: '#251F19', marginRight: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'rgba(222, 126, 81, 0.15)' },
  dayCardSelected: { backgroundColor: '#DE7E51', borderColor: '#DE7E51' },
  dayName: { color: '#8A8E99', fontSize: 11, fontWeight: '600', marginBottom: 4 },
  dayNum: { color: '#F7F8F8', fontSize: 22, fontWeight: '800' },
  dayMonth: { color: '#8A8E99', fontSize: 10, marginTop: 2 },
  dayTextSelected: { color: '#F7F8F8' },
  // Seats counter
  counterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  counterButton: { width: 52, height: 52, borderRadius: 14, backgroundColor: '#251F19', justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: 'rgba(222, 126, 81, 0.15)' },
  counterSymbol: { color: '#DE7E51', fontSize: 28, fontWeight: '700' },
  counterDisplay: { flex: 1, marginHorizontal: 12, height: 52, borderRadius: 14, backgroundColor: '#251F19', justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: 'rgba(222, 126, 81, 0.15)' },
  counterValue: { color: '#DE7E51', fontSize: 18, fontWeight: '800' },
  // Preferences
  preferencesCard: { marginTop: 20, paddingTop: 18, borderTopWidth: 1.5, borderTopColor: 'rgba(222, 126, 81, 0.1)' },
  toggle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(222, 126, 81, 0.08)' },
  toggleLabel: { color: '#F7F8F8', fontSize: 15, fontWeight: '600' },
  toggleOn: { backgroundColor: 'rgba(222, 126, 81, 0.2)', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1, borderColor: 'rgba(222, 126, 81, 0.4)' },
  toggleOff: { backgroundColor: 'rgba(222, 126, 81, 0.05)', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1, borderColor: 'rgba(222, 126, 81, 0.12)' },
  toggleText: { color: '#DE7E51', fontSize: 12, fontWeight: 'bold' },
  postBtn: { marginTop: 32, backgroundColor: '#DE7E51', borderRadius: 16, padding: 18, alignItems: 'center' },
  postBtnText: { color: '#F7F8F8', fontSize: 18, fontWeight: 'bold', letterSpacing: 0.3 },
  // Modals
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#222429', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '70%', borderTopWidth: 1.5, borderTopColor: 'rgba(222, 126, 81, 0.15)' },
  modalTitle: { color: '#F7F8F8', fontSize: 18, fontWeight: '800', marginBottom: 16 },
  modalList: { marginBottom: 14 },
  cityRow: { paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(222, 126, 81, 0.08)' },
  cityText: { color: '#F7F8F8', fontSize: 16, fontWeight: '500' },
  modalClose: { marginTop: 10, alignItems: 'center', paddingVertical: 14, borderRadius: 14, backgroundColor: '#251F19', borderWidth: 1.5, borderColor: 'rgba(222, 126, 81, 0.15)' },
  modalCloseText: { color: '#DE7E51', fontSize: 15, fontWeight: '700' },
  // Time picker
  timePickerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 200 },
  timeColumn: { flex: 1, alignItems: 'center' },
  timeColumnLabel: { color: '#8A8E99', fontSize: 12, fontWeight: '600', marginBottom: 8 },
  timeScroll: { width: '100%' },
  timeItem: { paddingVertical: 12, alignItems: 'center', borderRadius: 12, marginBottom: 4 },
  timeItemSelected: { backgroundColor: '#DE7E51' },
  timeItemText: { color: '#8A8E99', fontSize: 20, fontWeight: '600' },
  timeItemTextSelected: { color: '#F7F8F8', fontWeight: '800' },
  timeSeparator: { color: '#DE7E51', fontSize: 32, fontWeight: '800', marginHorizontal: 12, marginTop: 20 },
})
