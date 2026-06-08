import express, { Request, Response } from 'express'
import pool from '../config/database'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import Twilio from 'twilio'
import nodemailer from 'nodemailer'
import multer from 'multer'
import path from 'path'
import { OAuth2Client } from 'google-auth-library'
import { notifyAdmin } from '../utils/notifyAdmin'
import { protect } from '../middleware/auth'

const upload = multer({
  storage: multer.diskStorage({
    destination: 'uploads/',
    filename: (req, file, cb) => cb(null, `${Date.now()}_${file.originalname}`)
  })
})

const router = express.Router()
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ''
const googleOauthClient = GOOGLE_CLIENT_ID ? new OAuth2Client(GOOGLE_CLIENT_ID) : null

async function verifyGoogleIdToken(idToken: string) {
  if (!googleOauthClient) return null
  const ticket = await googleOauthClient.verifyIdToken({ idToken, audience: GOOGLE_CLIENT_ID })
  return ticket.getPayload()
}

// ── Email sender via Gmail / any SMTP ──────────────────────────────────
async function sendEmail(to: string, subject: string, html: string, text: string): Promise<boolean> {
  const user = process.env.EMAIL_USER
  const pass = process.env.EMAIL_PASS?.replace(/\s/g, '') // remove any spaces from app password
  const host = process.env.EMAIL_HOST || 'smtp.gmail.com'
  const port = parseInt(process.env.EMAIL_PORT || '587')

  if (!user || !pass) {
    console.warn('⚠️  Email not configured: EMAIL_USER or EMAIL_PASS missing in .env')
    return false
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      tls: { rejectUnauthorized: false }, // avoids SSL issues in some environments
    })

    // Verify connection before sending
    await transporter.verify()
    
    await transporter.sendMail({
      from: `"Fi Thnitek" <${user}>`,
      to,
      subject,
      html,
      text,
    })
    console.log(`✉️  Email sent to ${to} | subject: ${subject}`)
    return true
  } catch (e: any) {
    console.error('❌ Email send error:', e?.message)
    console.error('   → SMTP Code:', e?.code)
    console.error('   → SMTP Response:', e?.response)
    console.error('   → Check EMAIL_USER and EMAIL_PASS in .env')
    console.error('   → EMAIL_USER:', process.env.EMAIL_USER)
    console.error('   → EMAIL_PASS length:', process.env.EMAIL_PASS?.replace(/\s/g,'')?.length, 'chars')
    console.error('   → Make sure Gmail 2FA is ON and you used an App Password (not your real password)')
    console.error('   → App Password: myaccount.google.com/apppasswords')
    console.error('   → Full error:', JSON.stringify(e, Object.getOwnPropertyNames(e)))
    return false
  }
}

async function sendOtpEmail(to: string, otp: string): Promise<boolean> {
  return sendEmail(
    to,
    `Your Fi Thnitek verification code: ${otp}`,
    `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; background: #0F0C0A; color: #F9F7F3; border-radius: 16px; padding: 40px; border: 1px solid rgba(200,75,49,0.2);">
        <h2 style="color: #C84B31; margin-top: 0;">🚗 Fi Thnitek</h2>
        <p style="color: #9D8B7E; font-size: 15px;">Your verification code is:</p>
        <div style="font-size: 48px; font-weight: 900; letter-spacing: 16px; color: #F9F7F3; background: rgba(200,75,49,0.08); border: 2px solid rgba(200,75,49,0.3); border-radius: 12px; padding: 20px 24px; text-align: center; margin: 24px 0;">${otp}</div>
        <p style="color: #9D8B7E; font-size: 13px;">This code expires in <strong style="color: #F9F7F3;">5 minutes</strong>. Do not share it with anyone.</p>
        <hr style="border-color: rgba(200,75,49,0.15); margin: 24px 0;" />
        <p style="color: #4A3E38; font-size: 12px;">If you didn't request this, ignore this email.</p>
      </div>
    `,
    `Your Fi Thnitek verification code is: ${otp}\nValid for 5 minutes. Do not share it.`
  )
}

async function sendPasswordResetEmail(to: string, otp: string): Promise<boolean> {
  return sendEmail(
    to,
    `Reset your Fi Thnitek password`,
    `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; background: #0F0C0A; color: #F9F7F3; border-radius: 16px; padding: 40px; border: 1px solid rgba(200,75,49,0.2);">
        <h2 style="color: #C84B31; margin-top: 0;">🔑 Password Reset</h2>
        <p style="color: #9D8B7E; font-size: 15px;">We received a request to reset your <strong style="color: #F9F7F3;">Fi Thnitek</strong> password.</p>
        <p style="color: #9D8B7E; font-size: 14px;">Enter this code in the app:</p>
        <div style="font-size: 48px; font-weight: 900; letter-spacing: 16px; color: #F9F7F3; background: rgba(200,75,49,0.08); border: 2px solid rgba(200,75,49,0.3); border-radius: 12px; padding: 20px 24px; text-align: center; margin: 24px 0;">${otp}</div>
        <p style="color: #9D8B7E; font-size: 13px;">This code expires in <strong style="color: #F9F7F3;">10 minutes</strong>.</p>
        <hr style="border-color: rgba(200,75,49,0.15); margin: 24px 0;" />
        <p style="color: #4A3E38; font-size: 12px;">If you didn't request a password reset, you can safely ignore this email. Your password will not be changed.</p>
      </div>
    `,
    `Fi Thnitek Password Reset\n\nYour reset code is: ${otp}\nThis code expires in 10 minutes.\n\nIf you didn't request this, ignore this email.`
  )
}

// ── SMS sender (Twilio → Vonage SMS API → dev console) ──────────────────────
function toE164(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.startsWith('216')) return `+${digits}`
  if (digits.startsWith('0')) return `+216${digits.slice(1)}`
  return `+216${digits}`
}

async function sendSms(to: string, body: string): Promise<boolean> {
  const e164 = toE164(to)

  // ── Try Twilio first ──
  const sid    = process.env.TWILIO_ACCOUNT_SID
  const token  = process.env.TWILIO_AUTH_TOKEN
  const fromTw = process.env.TWILIO_PHONE_NUMBER

  if (sid && token && fromTw) {
    try {
      const client = Twilio(sid, token)
      const msg = await client.messages.create({ body, from: fromTw, to: e164 })
      const ok = !!msg.sid && msg.status !== 'failed' && msg.status !== 'undelivered'
      console.log(`📱 Twilio → ${e164} | status: ${msg.status} | sid: ${msg.sid}`)
      return ok
    } catch (e: any) {
      console.error('Twilio error:', e?.message)
    }
  }

  // ── Try Vonage REST SMS API (more reliable than Messages SDK) ──
  const vonageKey    = process.env.VONAGE_API_KEY
  const vonageSecret = process.env.VONAGE_API_SECRET
  const fromVn = process.env.VONAGE_FROM || 'FiThnitek'

  if (vonageKey && vonageSecret) {
    try {
      const https = await import('https')
      const querystring = await import('querystring')
      const postData = querystring.default.stringify({
        api_key: vonageKey,
        api_secret: vonageSecret,
        to: e164.replace('+', ''),
        from: fromVn,
        text: body,
        type: 'unicode',
      })
      const vonageResp: any = await new Promise((resolve, reject) => {
        const req = https.default.request({
          hostname: 'rest.nexmo.com',
          path: '/sms/json',
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Content-Length': Buffer.byteLength(postData),
          },
        }, (res) => {
          let data = ''
          res.on('data', chunk => data += chunk)
          res.on('end', () => resolve(JSON.parse(data)))
        })
        req.on('error', reject)
        req.write(postData)
        req.end()
      })
      const firstMsg = vonageResp?.messages?.[0]
      const ok = firstMsg?.status === '0'
      console.log(`📱 Vonage → ${e164} | status: ${firstMsg?.status} | id: ${firstMsg?.['message-id']} | network: ${firstMsg?.network}`)
      if (!ok) {
        console.error('❌ Vonage SMS failed:')
        console.error('   error-text:', firstMsg?.['error-text'])
        console.error('   status code:', firstMsg?.status)
        console.error('   to:', firstMsg?.to)
        console.error('   NOTE: Vonage free trial only sends to verified numbers.')
        console.error('   Pre-verify at: dashboard.nexmo.com/your-numbers/test-numbers')
        console.error('   Full response:', JSON.stringify(vonageResp))
      }
      return ok
    } catch (e: any) {
      console.error('Vonage REST error:', e?.message || e)
      console.error('Full Vonage exception:', JSON.stringify(e))
    }
  }

  // ── No provider configured ──
  console.error('❌ No SMS provider configured. Set TWILIO_* or VONAGE_* variables in .env')
  return false
}

// Store OTPs temporarily in memory (phone → otp data)
const otpStore: Record<string, { otp: string; expires: number; userId: string; rateLimit: number; email?: string; channel: 'sms' | 'email' | 'none' }> = {}

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString()

const generateToken = (id: string, phone: string, email: string | null, fullName: string | null, role: string, phone_verified: boolean, avatar_url?: string) =>
  jwt.sign({ sub: id, id, phone_number: phone, email, full_name: fullName ?? '', role, phone_verified, avatar_url }, process.env.JWT_SECRET!, { expiresIn: '30d' })

// POST /api/auth/register
router.post('/register', async (req: Request, res: Response) => {
  const { full_name, email, password, phone_number, device_id } = req.body

  if (!full_name || !email || !password || !phone_number) {
    return res.status(400).json({ message: 'All fields are required.' })
  }

  try {
    // Check if user exists by email or phone
    const existing = await pool.query('SELECT id FROM users WHERE email = $1 OR phone_number = $2', [email, phone_number])
    if (existing.rows.length > 0) {
      return res.status(400).json({ message: 'User with this email or phone number already exists.' })
    }

    const salt = await bcrypt.genSalt(10)
    const password_hash = await bcrypt.hash(password, salt)

    const newUser = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, phone_number, phone_verified, device_id)
       VALUES ($1, $2, $3, $4, false, $5) RETURNING *`,
      [full_name, email, password_hash, phone_number, device_id || null]
    )

    await pool.query('INSERT INTO wallets (user_id) VALUES ($1)', [newUser.rows[0].id])
    await notifyAdmin('system_alert', `A new user signed up: ${newUser.rows[0].full_name}`, newUser.rows[0].id)

    const token = generateToken(newUser.rows[0].id, phone_number, email, full_name, 'user', false)

    res.status(201).json({
      message: 'Registration successful. Please verify your phone number.',
      token,
      user: {
        id: newUser.rows[0].id,
        phone_number: newUser.rows[0].phone_number,
        email: newUser.rows[0].email,
        full_name: newUser.rows[0].full_name,
        avatar_url: newUser.rows[0].avatar_url,
        phone_verified: false,
        role: 'user'
      }
    })
  } catch (err: any) {
    console.error('Register error:', err)
    res.status(500).json({ message: 'Server error during registration' })
  }
})

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' })
  }

  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email])
    if (result.rows.length === 0) {
      return res.status(400).json({ message: 'Invalid credentials.' })
    }

    const user = result.rows[0]
    
    // Check password
    if (!user.password_hash) {
      return res.status(400).json({ message: 'Please login using your original signup method (e.g. Google).' })
    }

    const isMatch = await bcrypt.compare(password, user.password_hash)
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials.' })
    }

    const adminEmail = process.env.ADMIN_EMAIL ?? ''
    const role = adminEmail && email.toLowerCase() === adminEmail.toLowerCase() ? 'admin' : 'user'

    const token = generateToken(user.id, user.phone_number, user.email, user.full_name, role, user.phone_verified)

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        phone_number: user.phone_number,
        email: user.email,
        full_name: user.full_name,
        avatar_url: user.avatar_url,
        phone_verified: user.phone_verified,
        role
      }
    })
  } catch (err: any) {
    console.error('Login error:', err)
    res.status(500).json({ message: 'Server error during login' })
  }
})

// POST /api/auth/google
router.post('/google', async (req: Request, res: Response) => {
  let { email, name, google_id, picture, id_token } = req.body

  if (id_token && googleOauthClient) {
    try {
      const payload = await verifyGoogleIdToken(id_token)
      if (payload?.email && payload?.sub) {
        email = payload.email
        name = payload.name || payload.email.split('@')[0]
        google_id = payload.sub
        picture = payload.picture || picture
      }
    } catch (err: any) {
      console.error('Google ID token verification failed:', err?.message || err)
      return res.status(401).json({ message: 'Invalid Google token' })
    }
  }

  if (!email || !google_id) return res.status(400).json({ message: 'Google credentials required' })

  try {
    const adminEmail = process.env.ADMIN_EMAIL ?? ''
    const role = adminEmail && email.toLowerCase() === adminEmail.toLowerCase() ? 'admin' : 'user'

    let user = await pool.query('SELECT * FROM users WHERE google_id = $1 OR email = $2 LIMIT 1', [google_id, email])

    if (user.rows.length === 0) {
      const newUser = await pool.query(
        `INSERT INTO users (email, google_id, full_name, phone_verified, avatar_url)
         VALUES ($1, $2, $3, false, $4) RETURNING *`,
        [email, google_id, name || email.split('@')[0], picture || null]
      )
      await pool.query('INSERT INTO wallets (user_id) VALUES ($1)', [newUser.rows[0].id])
      user = newUser
      
      await notifyAdmin('system_alert', `A new user signed up via Google: ${user.rows[0].full_name}`, user.rows[0].id)
    } else {
      await pool.query(
        'UPDATE users SET google_id=$1, full_name=COALESCE(full_name,$2), avatar_url=COALESCE(avatar_url,$3) WHERE id=$4',
        [google_id, name, picture, user.rows[0].id]
      )
      // fetch updated user row
      user = await pool.query('SELECT * FROM users WHERE id=$1', [user.rows[0].id])
    }

    const token = generateToken(user.rows[0].id, user.rows[0].phone_number, email, name || user.rows[0].full_name, role, user.rows[0].phone_verified, user.rows[0].avatar_url)

    res.json({
      message: 'Google sign-in successful ✅',
      token,
      user: {
        id: user.rows[0].id,
        phone_number: user.rows[0].phone_number,
        email,
        full_name: name,
        avatar_url: user.rows[0].avatar_url,
        role,
        phone_verified: user.rows[0].phone_verified
      }
    })
  } catch (e: any) {
    console.error('Google auth error:', e?.message)
    res.status(401).json({ message: 'Invalid Google token' })
  }
})

// POST /api/auth/send-otp
// Works both authenticated (to update phone) and unauthenticated (during registration)
// When unauthenticated, userId is stored as a temp placeholder 'guest_{phone}'
router.post('/send-otp', async (req: Request, res: Response) => {
  const { phone_number, email } = req.body
  if (!phone_number && !email) return res.status(400).json({ message: 'Phone number or email required' })

  const targetId = phone_number ? phone_number.replace(/\D/g, '') : email.replace(/[^a-zA-Z0-9]/g, '')
  const targetPhone = phone_number || ''
  
  // ── Resolve userId: use JWT if present, else use placeholder ──
  let userId = `guest_${targetId}`
  const authHeader = req.headers.authorization
  if (authHeader?.startsWith('Bearer ')) {
    try {
      const decoded: any = jwt.verify(authHeader.slice(7), process.env.JWT_SECRET!)
      userId = decoded.sub ?? decoded.id ?? userId
    } catch { /* token invalid or expired — treat as guest */ }
  }

  // ── Rate limit: 1 OTP per 60 seconds ──
  const existing_otp = otpStore[targetId]
  if (existing_otp && Date.now() < (existing_otp.rateLimit ?? 0)) {
    const wait = Math.ceil(((existing_otp.rateLimit ?? 0) - Date.now()) / 1000)
    return res.status(429).json({ message: `Please wait ${wait}s before requesting another code.` })
  }

  // ── Check if phone is already verified by another user ──
  if (targetPhone) {
    const existing = await pool.query(
      'SELECT id FROM users WHERE phone_number = $1 AND phone_verified = true AND id NOT LIKE $2',
      [targetPhone, `guest_%`]
    )
    if (existing.rows.length > 0 && !userId.startsWith('guest_')) {
      const existingUserId = existing.rows[0].id
      // Allow re-verification if it's the same user
      if (existingUserId !== userId) {
        return res.status(400).json({ message: 'Phone number is already registered to another account.' })
      }
    }
  }

  const otp = generateOTP()
  otpStore[targetId] = {
    otp,
    expires: Date.now() + 5 * 60 * 1000,
    userId,
    rateLimit: Date.now() + 60 * 1000,
    email: email || undefined,
    channel: 'none',
  }

  // ── Step 1: Try SMS ──
  let smsSent = false
  if (targetPhone) {
    smsSent = await sendSms(
      targetPhone,
      `رمز التحقق Fi Thnitek: ${otp}\nFi Thnitek code: ${otp}\n(Valid 5 min)`
    )
    console.log(`📱 OTP for ${targetPhone} (User: ${userId}): ${otp} | SMS sent: ${smsSent}`)
  }

  if (smsSent) {
    otpStore[targetId].channel = 'sms'
    return res.json({
      message: `Verification code sent to your phone ✅`,
      sms_sent: true,
      channel: 'sms',
    })
  }

  // ── Step 2: SMS failed — try email fallback ──
  if (targetPhone) {
    console.warn(`⚠️  SMS not delivered to ${targetPhone}. Trying email fallback...`)
  }

  if (email) {
    const emailSent = await sendOtpEmail(email, otp)
    if (emailSent) {
      otpStore[targetId].channel = 'email'
      return res.json({
        message: targetPhone ? `Couldn't reach your phone. Code sent to ${email} instead 📧` : `Code sent to ${email} 📧`,
        sms_sent: false,
        email_sent: true,
        channel: 'email',
        hint: `Check your email (including spam folder)`,
      })
    }
    console.warn(`⚠️  Email also failed for ${email}`)
  }

  // ── Step 3: Both failed — OTP is only in server logs (dev mode) ──
  otpStore[targetId].channel = 'none'
  console.warn(`\n\n======================================================`)
  console.warn(`🔑 DEV ONLY FALLBACK — OTP for ${targetId}: ${otp}`)
  console.warn(`======================================================\n\n`)
  res.status(200).json({
    message: email
      ? `Failed to send SMS/Email. Code printed to backend terminal logs (DEV MODE) 🔑`
      : `Failed to send SMS. Code printed to backend terminal logs (DEV MODE) 🔑`,
    sms_sent: false,
    email_sent: false,
    channel: 'console',
    needs_email: !email,
  })
})


// POST /api/auth/verify-otp
// Works both authenticated (phone update) and unauthenticated (registration verification)
router.post('/verify-otp', async (req: Request, res: Response) => {
  const { phone_number, email, otp, full_name } = req.body

  if (!phone_number && !email) return res.status(400).json({ message: 'Phone number or email required' })

  const targetId = phone_number ? phone_number.replace(/\D/g, '') : email.replace(/[^a-zA-Z0-9]/g, '')
  const targetPhone = phone_number || ''

  // ── Resolve userId from JWT if present ──
  let userId: string | null = null
  const authHeader = req.headers.authorization
  if (authHeader?.startsWith('Bearer ')) {
    try {
      const decoded: any = jwt.verify(authHeader.slice(7), process.env.JWT_SECRET!)
      userId = decoded.sub ?? decoded.id ?? null
    } catch { /* invalid token */ }
  }

  const stored = otpStore[targetId]
  if (!stored) return res.status(400).json({ message: 'No OTP found. Please request a new code.' })
  if (Date.now() > stored.expires) {
    delete otpStore[targetId]
    return res.status(400).json({ message: 'OTP expired. Please request a new code.' })
  }
  if (stored.otp !== String(otp).trim()) return res.status(400).json({ message: 'Invalid OTP code.' })

  // If authenticated, also check userId matches
  if (userId && !stored.userId.startsWith('guest_') && stored.userId !== userId) {
    return res.status(403).json({ message: 'OTP does not match your session.' })
  }

  delete otpStore[targetId]

  // ── If this is a guest (register flow), create or update user ──
  // ── If this is a guest (register flow), create or update user ──
  if (stored.userId.startsWith('guest_')) {
    try {
      // Check if user already exists
      let existingResult
      if (targetPhone) {
        existingResult = await pool.query('SELECT * FROM users WHERE phone_number = $1', [targetPhone])
      } else {
        existingResult = await pool.query('SELECT * FROM users WHERE email = $1', [email])
      }
      
      let user: any
      if (existingResult.rows.length > 0) {
        // Update existing user
        if (targetPhone) {
          const updated = await pool.query(
            'UPDATE users SET phone_verified = true, full_name = COALESCE(NULLIF($1, \'\'), full_name) WHERE phone_number = $2 RETURNING *',
            [full_name ?? null, targetPhone]
          )
          user = updated.rows[0]
        } else {
          const updated = await pool.query(
            'UPDATE users SET phone_verified = true, full_name = COALESCE(NULLIF($1, \'\'), full_name) WHERE email = $2 RETURNING *',
            [full_name ?? null, email]
          )
          user = updated.rows[0]
        }
      } else {
        // Create a new user
        if (targetPhone) {
          const newUser = await pool.query(
            `INSERT INTO users (full_name, phone_number, phone_verified) VALUES ($1, $2, true) RETURNING *`,
            [full_name || `User${targetPhone.slice(-4)}`, targetPhone]
          )
          await pool.query('INSERT INTO wallets (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [newUser.rows[0].id])
          user = newUser.rows[0]
          await notifyAdmin('system_alert', `New user via phone OTP: ${user.full_name}`, user.id)
        } else {
          const newUser = await pool.query(
            `INSERT INTO users (full_name, email, phone_verified) VALUES ($1, $2, true) RETURNING *`,
            [full_name || email.split('@')[0], email]
          )
          await pool.query('INSERT INTO wallets (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [newUser.rows[0].id])
          user = newUser.rows[0]
          await notifyAdmin('system_alert', `New user via email OTP: ${user.full_name}`, user.id)
        }
      }

      const adminPhone = process.env.ADMIN_PHONE ?? ''
      const adminEmail = process.env.ADMIN_EMAIL ?? ''
      const role = (targetPhone && adminPhone && targetPhone.replace(/\D/g, '').endsWith(adminPhone.replace(/\D/g, ''))) || 
                   (email && adminEmail && email.toLowerCase() === adminEmail.toLowerCase()) 
                   ? 'admin' : 'user'
                   
      const token = generateToken(user.id, user.phone_number, user.email, user.full_name, role, true, user.avatar_url)

      return res.json({
        message: 'Account verified successfully ✅',
        token,
        user: { id: user.id, phone_number: user.phone_number, email: user.email, full_name: user.full_name, role, phone_verified: true }
      })
    } catch (err: any) {
      console.error('Guest verify-otp error:', err)
      return res.status(500).json({ message: 'Failed to create account. Please try again.' })
    }
  }

  // ── Authenticated user: update phone ──
  try {
    let updated;
    if (targetPhone) {
      updated = await pool.query(
        'UPDATE users SET phone_number = $1, phone_verified = true WHERE id = $2 RETURNING *',
        [targetPhone, userId]
      )
    } else {
      updated = await pool.query(
        'UPDATE users SET email = $1, email_verified = true WHERE id = $2 RETURNING *',
        [email, userId]
      )
    }
    
    if (updated.rows.length === 0) return res.status(404).json({ message: 'User not found.' })
    const user = updated.rows[0]

    const adminEmail = process.env.ADMIN_EMAIL ?? ''
    const adminPhone = process.env.ADMIN_PHONE ?? ''
    const role = (user.phone_number && adminPhone && user.phone_number.replace(/\D/g, '').endsWith(adminPhone.replace(/\D/g, ''))) || 
                 (user.email && adminEmail && user.email.toLowerCase() === adminEmail.toLowerCase()) 
                 ? 'admin' : 'user'
                 
    const token = generateToken(user.id, user.phone_number, user.email, user.full_name, role, true, user.avatar_url)

    res.json({
      message: 'Account verified successfully ✅',
      token,
      user: { id: user.id, phone_number: user.phone_number, email: user.email, full_name: user.full_name, trust_score: user.trust_score, role, phone_verified: user.phone_verified, email_verified: user.email_verified }
    })
  } catch (err: any) {
    console.error('Authenticated verify-otp error:', err)
    return res.status(500).json({ message: 'Failed to verify account. Phone number may already be in use.' })
  }
})

// GET /api/auth/me
router.get('/me', protect, async (req: Request, res: Response) => {
  const userId = (req as any).user.id
  
  try {
    const result = await pool.query(
      'SELECT * FROM users WHERE id = $1',
      [userId]
    )
    if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' })

    const user = result.rows[0]
    const adminEmail = process.env.ADMIN_EMAIL ?? ''
    const role = adminEmail && user.email?.toLowerCase() === adminEmail.toLowerCase() ? 'admin' : 'user'

    // Return the full user object including new identity fields
    res.json({ ...user, role })
  } catch (err) {
    console.error('/me error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/auth/change-password
router.post('/change-password', protect, async (req: Request, res: Response) => {
  const { current_password, new_password } = req.body
  const userId = (req as any).user.id

  try {
    const result = await pool.query('SELECT password_hash FROM users WHERE id = $1', [userId])
    if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' })

    const user = result.rows[0]
    if (!user.password_hash) return res.status(400).json({ message: 'Please login using Google to change your method.' })

    const isMatch = await bcrypt.compare(current_password, user.password_hash)
    if (!isMatch) return res.status(400).json({ message: 'Incorrect current password' })

    const salt = await bcrypt.genSalt(10)
    const hash = await bcrypt.hash(new_password, salt)
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, userId])

    res.json({ message: 'Password updated successfully ✅' })
  } catch (err) {
    console.error('Change password error:', err)
    res.status(500).json({ message: 'Failed to update password' })
  }
})

// POST /api/auth/upload-doc
router.post('/upload-doc', protect, upload.single('document'), async (req: Request, res: Response) => {
  const userId = (req as any).user.id
  const { doc_type } = req.body // cin_front, cin_back, license, selfie, avatar
  
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' })
  if (!['cin_front', 'cin_back', 'license', 'selfie', 'avatar'].includes(doc_type)) {
    return res.status(400).json({ message: 'Invalid document type' })
  }

  const fileUrl = `/uploads/${req.file.filename}`
  const column = `${doc_type}_url`

  try {
    const updated = await pool.query(`UPDATE users SET ${column} = $1 WHERE id = $2 RETURNING *`, [fileUrl, userId])
    res.json({ message: 'Document uploaded successfully', fileUrl, user: updated.rows[0] })
  } catch (err) {
    console.error('Upload document error:', err)
    res.status(500).json({ message: 'Failed to upload document' })
  }
})


// POST /api/auth/update-profile
router.post('/update-profile', protect, async (req: Request, res: Response) => {
  const { full_name, bio, gender, language, dob, email, phone_number, country, state, city, postal_code, address } = req.body
  const userId = (req as any).user.id

  const updated = await pool.query(
    `UPDATE users SET full_name=COALESCE($1, full_name), bio=COALESCE($2, bio), gender=COALESCE($3, gender), language=COALESCE($4, language), email=COALESCE($5, email), phone_number=COALESCE($6, phone_number), country=COALESCE($7, country), state=COALESCE($8, state), city=COALESCE($9, city), postal_code=COALESCE($10, postal_code), address=COALESCE($11, address) WHERE id=$12 RETURNING *`,
    [full_name, bio, gender, language, email, phone_number, country, state, city, postal_code, address, userId]
  )

  res.json({ message: 'Profile updated ✅', user: updated.rows[0] })
})

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req: Request, res: Response) => {
  const { phone_number, email } = req.body
  if (!phone_number && !email) {
    return res.status(400).json({ message: 'Phone number or email is required' })
  }

  try {
    let userResult
    if (phone_number) {
      userResult = await pool.query('SELECT id, phone_number, email FROM users WHERE phone_number = $1', [phone_number])
    } else {
      userResult = await pool.query('SELECT id, phone_number, email FROM users WHERE email = $1', [email])
    }

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'No account found with this information.' })
    }

    const user = userResult.rows[0]
    const targetPhone = user.phone_number || ''
    const targetEmail = user.email || email || ''
    
    // Determine the ID to store the OTP under
    const targetId = targetPhone ? targetPhone.replace(/\D/g, '') : targetEmail.replace(/[^a-zA-Z0-9]/g, '')

    // Generate OTP
    const otp = generateOTP()
    otpStore[targetId] = {
      otp,
      expires: Date.now() + 10 * 60 * 1000, // 10 minutes for reset
      userId: user.id,
      rateLimit: Date.now() + 60 * 1000,
      email: targetEmail || undefined,
      channel: 'none',
    }

    // Step 1: Try SMS
    let smsSent = false
    if (targetPhone) {
      smsSent = await sendSms(
        targetPhone,
        `رمز استعادة كلمة المرور Fi Thnitek: ${otp}\nFi Thnitek password reset code: ${otp}\n(Valid 10 min)`
      )
      console.log(`📱 Reset OTP for ${targetPhone} (User: ${user.id}): ${otp} | SMS sent: ${smsSent}`)
    }

    if (smsSent) {
      otpStore[targetId].channel = 'sms'
      return res.json({
        message: `Password reset code sent to your phone ✅`,
        sms_sent: true,
        channel: 'sms',
        identifier: targetPhone,
        phone_number: targetPhone // keeping for backwards compatibility in frontend
      })
    }

    // Step 2: SMS failed — try email fallback
    if (targetEmail) {
      if (targetPhone) console.warn(`⚠️ SMS failed for reset. Trying email fallback to ${targetEmail}...`)
      const emailSent = await sendPasswordResetEmail(targetEmail, otp)
      if (emailSent) {
        otpStore[targetId].channel = 'email'
        return res.json({
          message: targetPhone ? `Couldn't reach your phone. Code sent to ${targetEmail} instead 📧` : `Code sent to ${targetEmail} 📧`,
          sms_sent: false,
          email_sent: true,
          channel: 'email',
          identifier: targetEmail,
          phone_number: targetEmail // Using email as the identifier
        })
      }
    }

    // Step 3: Both failed
    otpStore[targetId].channel = 'none'
    console.warn(`\n\n======================================================`)
    console.warn(`🔑 DEV ONLY FALLBACK — Reset OTP for ${targetId}: ${otp}`)
    console.warn(`======================================================\n\n`)
    res.status(200).json({
      message: targetEmail
        ? `Failed to send SMS/Email. Code printed to backend terminal logs (DEV MODE) 🔑`
        : `Failed to send SMS. Code printed to backend terminal logs (DEV MODE) 🔑`,
      sms_sent: false,
      email_sent: false,
      channel: 'console',
      identifier: targetPhone || targetEmail,
      phone_number: targetPhone || targetEmail,
      needs_email: !targetEmail,
    })
  } catch (err) {
    console.error('Forgot password error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/auth/reset-password
router.post('/reset-password', async (req: Request, res: Response) => {
  const { phone_number, otp, new_password } = req.body // phone_number is actually the "identifier" (phone or email)

  if (!phone_number || !otp || !new_password) {
    return res.status(400).json({ message: 'Phone/Email, OTP, and new password are required' })
  }

  // The frontend passes whatever it got back as `phone_number`
  const targetId = phone_number.includes('@') ? phone_number.replace(/[^a-zA-Z0-9]/g, '') : phone_number.replace(/\D/g, '')

  const stored = otpStore[targetId]
  if (!stored) return res.status(400).json({ message: 'No OTP found or expired. Please request a new one.' })
  if (Date.now() > stored.expires) {
    delete otpStore[targetId]
    return res.status(400).json({ message: 'OTP expired. Please request a new code.' })
  }
  if (stored.otp !== String(otp).trim()) return res.status(400).json({ message: 'Invalid OTP code.' })

  try {
    const salt = await bcrypt.genSalt(10)
    const hash = await bcrypt.hash(new_password, salt)

    await pool.query(
      'UPDATE users SET password_hash = $1 WHERE id = $2',
      [hash, stored.userId]
    )

    delete otpStore[targetId]
    res.json({ message: 'Password reset successfully ✅ You can now log in.' })
  } catch (err) {
    console.error('Reset password error:', err)
    res.status(500).json({ message: 'Failed to reset password' })
  }
})

export default router