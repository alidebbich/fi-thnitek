import express, { Response } from 'express'
import pool from '../config/database'
import { protect, AuthRequest } from '../middleware/auth'

const router = express.Router()

// GET /api/notifications — fetch all user notifications
router.get('/', protect, async (req: AuthRequest, res: Response) => {
  try {
    const notifications = await pool.query(
      `SELECT * FROM notifications 
       WHERE user_id = $1 
       ORDER BY created_at DESC`,
      [req.user!.id]
    )
    res.json({ notifications: notifications.rows })
  } catch (error) {
    console.error('Error fetching notifications:', error)
    res.status(500).json({ message: 'Failed to fetch notifications' })
  }
})

// GET /api/notifications/unread-count — fetch number of unread notifications
router.get('/unread-count', protect, async (req: AuthRequest, res: Response) => {
  try {
    const countRes = await pool.query(
      `SELECT COUNT(*) as unread_count FROM notifications 
       WHERE user_id = $1 AND is_read = false`,
      [req.user!.id]
    )
    res.json({ unread_count: parseInt(countRes.rows[0].unread_count, 10) })
  } catch (error) {
    console.error('Error fetching unread count:', error)
    res.status(500).json({ message: 'Failed to fetch unread count' })
  }
})

// PATCH /api/notifications/:id/read — mark a single notification as read
router.patch('/:id/read', protect, async (req: AuthRequest, res: Response) => {
  try {
    const notification = await pool.query(
      `UPDATE notifications SET is_read = true 
       WHERE id = $1 AND user_id = $2 RETURNING *`,
      [req.params.id, req.user!.id]
    )
    if (!notification.rows[0]) {
      return res.status(404).json({ message: 'Notification not found' })
    }
    res.json({ message: 'Notification marked as read', notification: notification.rows[0] })
  } catch (error) {
    console.error('Error marking notification as read:', error)
    res.status(500).json({ message: 'Failed to update notification' })
  }
})

// PATCH /api/notifications/read-all — mark all notifications as read
router.patch('/read-all', protect, async (req: AuthRequest, res: Response) => {
  try {
    await pool.query(
      `UPDATE notifications SET is_read = true 
       WHERE user_id = $1 AND is_read = false`,
      [req.user!.id]
    )
    res.json({ message: 'All notifications marked as read' })
  } catch (error) {
    console.error('Error marking all notifications as read:', error)
    res.status(500).json({ message: 'Failed to update notifications' })
  }
})

export default router
