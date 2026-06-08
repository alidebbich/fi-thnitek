import express, { Response } from 'express'
import pool from '../config/database'
import { protect, requirePhoneVerified, AuthRequest } from '../middleware/auth'
import { notifyAdmin } from '../utils/notifyAdmin'

const router = express.Router()

// POST /api/trips — driver posts a trip
router.post('/', protect, requirePhoneVerified, async (req: AuthRequest, res: Response) => {
  const {
    from_city, to_city, departure_time, available_seats,
    price_per_seat, meeting_point, waypoints, preferences,
    trip_type, subscription_days
  } = req.body

  const driver_id = req.user!.id
  const isAdmin = req.user!.role === 'admin'

  // Wallet check — admin posts for free, users must have balance
  if (!isAdmin) {
    const wallet = await pool.query('SELECT balance FROM wallets WHERE user_id = $1', [driver_id])
    if (!wallet.rows[0] || wallet.rows[0].balance < 1) {
      return res.status(400).json({ message: 'Insufficient wallet balance. Please top up to post trips. 💰' })
    }
  }

  // Check price cap
  const cap = await pool.query(
    'SELECT max_price_cap FROM route_prices WHERE from_city = $1 AND to_city = $2',
    [from_city, to_city]
  )
  if (cap.rows.length > 0 && price_per_seat > cap.rows[0].max_price_cap) {
    return res.status(400).json({
      message: `Price exceeds the maximum allowed (${cap.rows[0].max_price_cap} TND). Fi Thnitek only allows cost-sharing prices. ⚖️`
    })
  }

  // Create trip
  const trip = await pool.query(
    `INSERT INTO trips 
     (driver_id, from_city, to_city, departure_time, available_seats, price_per_seat, 
      meeting_point, waypoints, preferences, trip_type, subscription_days)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
    [driver_id, from_city, to_city, departure_time, available_seats,
     price_per_seat, meeting_point, JSON.stringify(waypoints || []),
     JSON.stringify(preferences || {}), trip_type || 'one_off',
     JSON.stringify(subscription_days || [])]
  )

  const tripId = trip.rows[0].id

  // Auto-generate trip_segments from waypoints
  const allPoints = [from_city, ...(waypoints || []).map((w: any) => w.city), to_city]
  for (let i = 0; i < allPoints.length - 1; i++) {
    const segCap = await pool.query(
      'SELECT max_price_cap FROM route_prices WHERE from_city=$1 AND to_city=$2',
      [allPoints[i], allPoints[i + 1]]
    )
    await pool.query(
      `INSERT INTO trip_segments 
       (trip_id, from_waypoint, to_waypoint, segment_order, seats_total, seats_remaining, segment_price, max_price_cap)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [tripId, allPoints[i], allPoints[i + 1], i + 1,
       available_seats, available_seats, price_per_seat,
       segCap.rows[0]?.max_price_cap || null]
    )
  }

  res.status(201).json({ message: 'Trip posted successfully 🚗', trip: trip.rows[0] })

  // Notify admin
  await notifyAdmin('system_alert', `A new trip was posted: ${from_city} to ${to_city}`, tripId)
})

// GET /api/trips/search
router.get('/search', async (req: AuthRequest, res: Response) => {
  const { from_city, to_city, date, seats } = req.query

  const trips = await pool.query(
    `SELECT t.*, u.full_name as driver_name, u.trust_score, u.avatar_url,
     ts.seats_remaining, ts.segment_price, ts.id as segment_id
     FROM trips t
     JOIN users u ON t.driver_id = u.id
     JOIN trip_segments ts ON ts.trip_id = t.id
     WHERE ts.from_waypoint ILIKE $1
     AND ts.to_waypoint ILIKE $2
     AND DATE(t.departure_time) = $3
     AND ts.seats_remaining >= $4
     AND t.status = 'posted'
     AND u.is_banned = false
     ORDER BY t.departure_time ASC`,
    [from_city, to_city, date, seats || 1]
  )

  res.json({ trips: trips.rows })
})

// GET /api/trips/:id
router.get('/:id', async (req: AuthRequest, res: Response) => {
  const trip = await pool.query(
    `SELECT t.*, u.full_name as driver_name, u.trust_score, u.avatar_url, u.cin_status,
     u.phone_number as driver_phone
     FROM trips t JOIN users u ON t.driver_id = u.id
     WHERE t.id = $1`,
    [req.params.id]
  )
  if (!trip.rows[0]) return res.status(404).json({ message: 'Trip not found' })

  const segments = await pool.query(
    'SELECT * FROM trip_segments WHERE trip_id = $1 ORDER BY segment_order',
    [req.params.id]
  )

  res.json({ trip: trip.rows[0], segments: segments.rows })
})

export default router