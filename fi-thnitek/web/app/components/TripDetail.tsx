'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import api from '../../lib/api'

export default function TripDetail() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  
  const tripId = params.id as string
  const segmentId = searchParams.get('segment_id')

  const [trip, setTrip] = useState<any>(null)
  const [segments, setSegments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingSuccess, setBookingSuccess] = useState(false)

  useEffect(() => {
    if (!tripId) return
    api.get(`/api/trips/${tripId}`)
      .then(res => {
        setTrip(res.data.trip)
        setSegments(res.data.segments)
        setLoading(false)
      })
      .catch(err => {
        console.error('Failed to load trip', err)
        setError('Could not load trip details.')
        setLoading(false)
      })
  }, [tripId])

  const handleBook = async () => {
    if (!segmentId) {
      alert('Missing segment ID. Please search for trips again to book.')
      return
    }

    setBookingLoading(true)
    try {
      await api.post('/api/bookings', {
        trip_id: tripId,
        segment_id: segmentId,
        seats_booked: 1,
        payment_method: 'cash',
        booking_type: 'one_off'
      })
      setBookingSuccess(true)
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error booking trip')
    }
    setBookingLoading(false)
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center text-[#8A8E99]">
        <span className="animate-pulse">Loading trip details...</span>
      </div>
    )
  }

  if (error || !trip) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <p className="text-[#DE7E51] mb-4">{error || 'Trip not found'}</p>
        <button onClick={() => router.back()} className="text-[#8A8E99] hover:text-[#F7F8F8]">
          ← Go back
        </button>
      </div>
    )
  }

  const prefs = typeof trip.preferences === 'string' ? JSON.parse(trip.preferences) : trip.preferences ?? {}
  const depTime = new Date(trip.departure_time)

  // Find the segment that matches segmentId or fallback to the first one
  const targetSegment = segments.find(s => s.id === segmentId) || segments[0]

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button onClick={() => router.back()} className="text-[#DE7E51] font-semibold flex items-center gap-2 mb-6 hover:text-[#EAA57D] transition-colors">
        <span>←</span> Back
      </button>

      {/* Main Trip Card */}
      <div className="bg-[#222429] border border-[rgba(222,126,81,0.15)] rounded-2xl p-6 mb-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
          <h1 className="text-2xl font-bold text-[#F7F8F8]">
            {targetSegment?.from_waypoint || trip.from_city} → {targetSegment?.to_waypoint || trip.to_city}
          </h1>
          <div className="text-right">
             <p className="text-3xl font-bold text-[#F2D8A7]">{targetSegment?.segment_price || trip.price_per_seat} <span className="text-lg font-normal">TND</span></p>
             <p className="text-[#8A8E99] text-sm">per seat</p>
          </div>
        </div>

        <div className="space-y-3 mb-6">
          <p className="text-[#F7F8F8] flex items-center gap-3">
            <span>📅</span> {depTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
          <p className="text-[#F7F8F8] flex items-center gap-3">
            <span>🕐</span> {depTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
          </p>
          <p className="text-[#F7F8F8] flex items-center gap-3">
            <span>📍</span> {trip.meeting_point || 'Not specified'}
          </p>
          <p className="text-[#F7F8F8] flex items-center gap-3">
            <span>💺</span> {targetSegment?.seats_remaining || trip.available_seats} seats available
          </p>
        </div>

        {/* Action Button */}
        {bookingSuccess ? (
          <div className="bg-[#22c55e]/10 border border-[#22c55e]/30 text-[#22c55e] px-4 py-4 rounded-xl text-center font-medium">
            🎉 Booking Requested! Waiting for driver approval.
            <div className="mt-4">
              <Link href="/bookings" className="text-sm underline hover:text-[#22c55e]/80">View my bookings</Link>
            </div>
          </div>
        ) : (
          <button 
            onClick={handleBook}
            disabled={bookingLoading}
            className="w-full bg-[#DE7E51] hover:bg-[#EAA57D] text-white font-bold text-lg py-4 rounded-xl shadow-[0_4px_14px_0_rgba(222,126,81,0.39)] transition-all disabled:opacity-70 flex justify-center items-center"
          >
            {bookingLoading ? (
              <span className="animate-pulse">Booking...</span>
            ) : (
              'Book This Trip 🚗'
            )}
          </button>
        )}
      </div>

      {/* Driver Card */}
      <div className="bg-[#222429] border border-[rgba(222,126,81,0.15)] rounded-2xl p-6 mb-6">
        <h2 className="text-lg font-bold text-[#F7F8F8] mb-4">Driver</h2>
        <div className="flex items-center gap-4">
           <div className="w-14 h-14 rounded-full bg-[#DE7E51]/20 flex items-center justify-center text-2xl font-bold text-[#DE7E51] border border-[#DE7E51]/30">
            {trip.driver_name?.[0]?.toUpperCase() ?? '?'}
          </div>
          <div>
            <p className="text-[#F7F8F8] font-medium text-lg">{trip.driver_name}</p>
            <div className="flex items-center gap-3 text-sm mt-1">
              <span className="text-[#F2D8A7]">★ Trust Score: {trip.trust_score}/100</span>
              {trip.cin_status === 'verified' && (
                 <span className="text-[#22c55e] flex items-center gap-1">
                   ✓ ID Verified
                 </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Preferences Card */}
      <div className="bg-[#222429] border border-[rgba(222,126,81,0.15)] rounded-2xl p-6">
        <h2 className="text-lg font-bold text-[#F7F8F8] mb-4">Preferences</h2>
        <div className="flex flex-col gap-3">
           <p className="text-[#F7F8F8] flex items-center gap-3">
             {prefs.smoking ? '🚬 Smoking allowed' : '🚭 No smoking'}
           </p>
           <p className="text-[#F7F8F8] flex items-center gap-3">
             {prefs.music ? '🎵 Music on' : '🔇 No music'}
           </p>
           <p className="text-[#F7F8F8] flex items-center gap-3">
             {prefs.women_only ? '👩 Women only' : '👥 Mixed'}
           </p>
        </div>
      </div>

    </div>
  )
}
