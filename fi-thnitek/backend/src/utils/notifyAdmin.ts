import pool from '../config/database'
import dotenv from 'dotenv'

dotenv.config()

export const notifyAdmin = async (type: string, message: string, related_id: string | null = null) => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL
    const adminPhone = process.env.ADMIN_PHONE

    let query = ''
    let params: any[] = []

    if (adminEmail) {
      query = 'SELECT id FROM users WHERE email = $1 LIMIT 1'
      params = [adminEmail]
    } else if (adminPhone) {
      query = 'SELECT id FROM users WHERE phone_number LIKE $1 LIMIT 1'
      params = [`%${adminPhone.replace(/\D/g, '')}`]
    } else {
      return // No admin configured
    }

    const adminRes = await pool.query(query, params)
    
    if (adminRes.rows.length > 0) {
      const adminId = adminRes.rows[0].id
      await pool.query(
        `INSERT INTO notifications (user_id, type, message, related_id)
         VALUES ($1, $2, $3, $4)`,
        [adminId, type, message, related_id]
      )
    }
  } catch (error) {
    console.error('Failed to notify admin:', error)
  }
}
