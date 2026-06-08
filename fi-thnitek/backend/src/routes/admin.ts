import express, { Response } from 'express'
import pool from '../config/database'
import { protect, AuthRequest } from '../middleware/auth'

const router = express.Router()

// GET /api/admin/stats — admin only
router.get('/stats', protect, async (req: AuthRequest, res: Response) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' })
  }

  try {
    const [
      usersRes, tripsRes, bookingsRes,
      confirmedRes, pendingRes, revenueRes,
      recentBookingsRes, recentUsersRes,
    ] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM users'),
      pool.query('SELECT COUNT(*) FROM trips'),
      pool.query('SELECT COUNT(*) FROM bookings'),
      pool.query("SELECT COUNT(*) FROM bookings WHERE status = 'confirmed'"),
      pool.query("SELECT COUNT(*) FROM bookings WHERE status = 'pending'"),
      pool.query("SELECT COALESCE(SUM(total_price), 0) FROM bookings WHERE status = 'confirmed'"),
      pool.query(`
        SELECT b.*, u.full_name as passenger_name, u.phone_number,
               t.from_city, t.to_city, t.departure_time
        FROM bookings b
        JOIN users u ON b.passenger_id = u.id
        JOIN trips t ON b.trip_id = t.id
        ORDER BY b.created_at DESC LIMIT 10
      `),
      pool.query(`
        SELECT id, full_name, phone_number, email, created_at, trust_score
        FROM users ORDER BY created_at DESC LIMIT 10
      `),
    ])

    res.json({
      total_users:       parseInt(usersRes.rows[0].count),
      total_trips:       parseInt(tripsRes.rows[0].count),
      total_bookings:    parseInt(bookingsRes.rows[0].count),
      confirmed_bookings: parseInt(confirmedRes.rows[0].count),
      pending_bookings:  parseInt(pendingRes.rows[0].count),
      total_revenue:     parseFloat(revenueRes.rows[0].coalesce),
      recent_bookings:   recentBookingsRes.rows,
      recent_users:      recentUsersRes.rows,
    })
  } catch (e: any) {
    console.error('Admin stats error:', e?.message)
    res.status(500).json({ message: 'Failed to load stats' })
  }
})

export default router
