import express, { Response } from 'express'
import pool from '../config/database'
import { protect, requirePhoneVerified, AuthRequest } from '../middleware/auth'

const router = express.Router()

// GET /api/messages — get all conversations for the current user
router.get('/', protect, requirePhoneVerified, async (req: AuthRequest, res: Response) => {
  const userId = req.user!.id
  try {
    const conversations = await pool.query(
      `SELECT 
        b.id as booking_id,
        t.from_city, t.to_city, t.departure_time,
        CASE WHEN b.passenger_id = $1 THEN driver.full_name ELSE passenger.full_name END as other_person_name,
        CASE WHEN b.passenger_id = $1 THEN driver.avatar_url ELSE passenger.avatar_url END as other_person_avatar,
        (SELECT content FROM messages WHERE booking_id = b.id ORDER BY created_at DESC LIMIT 1) as last_message,
        (SELECT created_at FROM messages WHERE booking_id = b.id ORDER BY created_at DESC LIMIT 1) as last_message_time
       FROM bookings b
       JOIN trips t ON b.trip_id = t.id
       JOIN users passenger ON b.passenger_id = passenger.id
       JOIN users driver ON t.driver_id = driver.id
       WHERE b.passenger_id = $1 OR t.driver_id = $1
       ORDER BY last_message_time DESC NULLS LAST`,
      [userId]
    )
    res.json({ conversations: conversations.rows })
  } catch (err: any) {
    console.error('Error fetching conversations:', err.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/messages/:booking_id — get chat history
router.get('/:booking_id', protect, requirePhoneVerified, async (req: AuthRequest, res: Response) => {
  const messages = await pool.query(
    `SELECT m.*, u.full_name as sender_name
     FROM messages m
     JOIN users u ON m.sender_id = u.id
     WHERE m.booking_id = $1
     ORDER BY m.created_at ASC`,
    [req.params.booking_id]
  )
  res.json({ messages: messages.rows })
})

// POST /api/messages — send message
router.post('/', protect, requirePhoneVerified, async (req: AuthRequest, res: Response) => {
  const { booking_id, content } = req.body
  const sender_id = req.user!.id

  const message = await pool.query(
    `INSERT INTO messages (booking_id, sender_id, content)
     VALUES ($1, $2, $3) RETURNING *`,
    [booking_id, sender_id, content]
  )

  // Find the recipient (driver or passenger)
  const booking = await pool.query(
    `SELECT b.passenger_id, t.driver_id 
     FROM bookings b 
     JOIN trips t ON b.trip_id = t.id 
     WHERE b.id = $1`,
    [booking_id]
  )

  if (booking.rows[0]) {
    const { passenger_id, driver_id } = booking.rows[0]
    const recipient_id = sender_id === passenger_id ? driver_id : passenger_id
    
    await pool.query(
      `INSERT INTO notifications (user_id, type, message, related_id)
       VALUES ($1, $2, $3, $4)`,
      [recipient_id, 'new_message', 'You have a new message!', booking_id]
    )
  }

  res.status(201).json({ message: message.rows[0] })
})

export default router