import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

export interface AuthRequest extends Request {
  user?: { id: string; phone_number?: string; email?: string; role: string; phone_verified: boolean }
}

export const protect = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ message: 'No token, not authorized' })

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string; phone_number?: string; email?: string; role: string; phone_verified: boolean }
    req.user = decoded
    next()
  } catch {
    res.status(401).json({ message: 'Token invalid' })
  }
}

export const requirePhoneVerified = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user?.phone_verified) {
    return res.status(403).json({ message: 'Phone verification required to access this feature.' })
  }
  next()
}