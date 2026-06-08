import express, { Response } from 'express'
import pool from '../config/database'
import { protect, requirePhoneVerified, AuthRequest } from '../middleware/auth'
import { notifyAdmin } from '../utils/notifyAdmin'

const router = express.Router()

// POST /api/bookings — passenger books a seat
router.post('/', protect, requirePhoneVerified, async (req: AuthRequest, res: Response) => {
  const { trip_id, segment_id, seats_booked, payment_method, booking_type, subscription_start } = req.body
  const passenger_id = req.user!.id

  // Get segment info
  const segment = await pool.query('SELECT * FROM trip_segments WHERE id = $1', [segment_id])
  if (!segment.rows[0]) return res.status(404).json({ message: 'Segment not found' })

  if (segment.rows[0].seats_remaining < seats_booked) {
    return res.status(400).json({ message: 'Not enough seats available 😔' })
  }

  const total_price = segment.rows[0].segment_price * seats_booked

  // Create booking
  const booking = await pool.query(
    `INSERT INTO bookings 
     (trip_id, passenger_id, segment_id, pickup_waypoint, dropoff_waypoint,
      seats_booked, price, payment_method, booking_type, subscription_start)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
    [trip_id, passenger_id, segment_id,
     segment.rows[0].from_waypoint, segment.rows[0].to_waypoint,
     seats_booked, total_price, payment_method || 'cash',
     booking_type || 'one_off', subscription_start || null]
  )

  // Decrement seats_remaining on segment
  await pool.query(
    'UPDATE trip_segments SET seats_remaining = seats_remaining - $1 WHERE id = $2',
    [seats_booked, segment_id]
  )

  // Notify the driver
  const trip = await pool.query('SELECT driver_id FROM trips WHERE id = $1', [trip_id])
  if (trip.rows[0]) {
    await pool.query(
      `INSERT INTO notifications (user_id, type, message, related_id)
       VALUES ($1, $2, $3, $4)`,
      [trip.rows[0].driver_id, 'booking_request', 'Someone requested to book a seat on your trip!', booking.rows[0].id]
    )
  }

  // Notify admin
  await notifyAdmin('system_alert', `A new booking was requested`, booking.rows[0].id)

  res.status(201).json({ message: 'Booking requested! Waiting for driver approval 🎉', booking: booking.rows[0] })
})

// GET /api/bookings/my — get my bookings as passenger
router.get('/my', protect, async (req: AuthRequest, res: Response) => {
  const bookings = await pool.query(
    `SELECT b.*, t.from_city, t.to_city, t.departure_time, t.meeting_point,
     u.full_name as driver_name, u.trust_score, u.avatar_url
     FROM bookings b
     JOIN trips t ON b.trip_id = t.id
     JOIN users u ON t.driver_id = u.id
     WHERE b.passenger_id = $1
     ORDER BY b.created_at DESC`,
    [req.user!.id]
  )
  res.json({ bookings: bookings.rows })
})

// PATCH /api/bookings/:id/status — driver accepts or declines
router.patch('/:id/status', protect, async (req: AuthRequest, res: Response) => {
  const { status } = req.body // 'confirmed' or 'cancelled'
  const booking_id = req.params.id

  const booking = await pool.query(
    `UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *`,
    [status, booking_id]
  )

  // If cancelled — give back the seats
  if (status === 'cancelled') {
    await pool.query(
      'UPDATE trip_segments SET seats_remaining = seats_remaining + $1 WHERE id = $2',
      [booking.rows[0].seats_booked, booking.rows[0].segment_id]
    )
  }

  // If completed — deduct 5% from driver wallet
  if (status === 'completed') {
    const commission = booking.rows[0].price * 0.05
    const trip = await pool.query('SELECT driver_id FROM trips WHERE id = $1', [booking.rows[0].trip_id])
    await pool.query(
      'UPDATE wallets SET balance = balance - $1, updated_at = NOW() WHERE user_id = $2',
      [commission, trip.rows[0].driver_id]
    )
    console.log(`💰 Commission deducted: ${commission} TND from driver`)
  }

  // Notify the passenger
  if (status === 'confirmed' || status === 'cancelled') {
    const message = status === 'confirmed' 
      ? 'Your booking request has been confirmed! 🎉'
      : 'Your booking request was declined. 😔'
      
    await pool.query(
      `INSERT INTO notifications (user_id, type, message, related_id)
       VALUES ($1, $2, $3, $4)`,
      [booking.rows[0].passenger_id, 'booking_status', message, booking.rows[0].id]
    )
  }

  res.json({ message: `Booking ${status} ✅`, booking: booking.rows[0] })
})

export default router