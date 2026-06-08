// Trigger restart for env variables
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { createServer } from 'http'
import { Server } from 'socket.io'
import { createProxyMiddleware } from 'http-proxy-middleware'
import './config/database'
import authRoutes from './routes/auth'
import tripRoutes from './routes/trips'
import bookingRoutes from './routes/bookings'
import messageRoutes from './routes/messages'
import adminRoutes from './routes/admin'
import notificationRoutes from './routes/notifications'

dotenv.config()

const app = express()
const httpServer = createServer(app)
const io = new Server(httpServer, { cors: { origin: '*' } })

app.use(cors())
app.use(express.json())

// Serve static uploads
import path from 'path'
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

// ── API routes ────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes)
app.use('/api/trips', tripRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/messages', messageRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/notifications', notificationRoutes)

// ── Socket.io — real time chat ────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`🔌 User connected: ${socket.id}`)

  socket.on('join_booking', (booking_id: string) => {
    socket.join(booking_id)
    console.log(`👥 Socket joined room: ${booking_id}`)
  })

  socket.on('send_message', (data: {
    booking_id: string
    sender_id: string
    sender_name: string
    content: string
  }) => {
    io.to(data.booking_id).emit('receive_message', {
      ...data,
      created_at: new Date().toISOString()
    })
  })

  socket.on('disconnect', () => {
    console.log(`❌ User disconnected: ${socket.id}`)
  })
})

// ── Proxy everything else → Next.js on port 3001 ──────────────────────────────
// The web frontend runs on 3001 internally; users only ever open port 5000.
const WEB_PORT = 3001
app.use('/', createProxyMiddleware({
  target: `http://localhost:${WEB_PORT}`,
  changeOrigin: true,
  ws: true,
  on: {
    error: (_err, _req, res: any) => {
      res.writeHead?.(502, { 'Content-Type': 'text/plain' })
      res.end('Web server not ready yet — start it with: npm run web')
    }
  }
}))

const PORT = process.env.PORT || 5000
httpServer.listen(PORT, () => {
  console.log(`✅ Fi Thnitek server running on http://localhost:${PORT}`)
  console.log(`   API → http://localhost:${PORT}/api/`)
  console.log(`   Web → http://localhost:${PORT}/ (proxied from :${WEB_PORT})`)
})

export { io }