import type { NextFunction, Request, Response } from 'express'
import { verifyToken } from '../services/tokenService.js'

export type AuthenticatedRequest = Request & {
  user?: { userId: string; role: 'customer' | 'admin' }
}

export function authMiddleware(
  request: AuthenticatedRequest,
  response: Response,
  next: NextFunction,
) {
  const header = request.header('Authorization')
  const token = header?.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token) {
    response.status(401).json({ message: 'Authentication required' })
    return
  }
  try {
    request.user = verifyToken(token)
    next()
  } catch {
    response.status(401).json({ message: 'Invalid or expired token' })
  }
}

export function optionalAuthMiddleware(
  request: AuthenticatedRequest,
  _response: Response,
  next: NextFunction,
) {
  const header = request.header('Authorization')
  const token = header?.startsWith('Bearer ') ? header.slice(7) : ''
  if (token) {
    try {
      request.user = verifyToken(token)
    } catch {
      /* guest request continues without identity */
    }
  }
  next()
}

export function adminMiddleware(
  request: AuthenticatedRequest,
  response: Response,
  next: NextFunction,
) {
  if (request.user?.role !== 'admin') {
    response.status(403).json({ message: 'Admin access required' })
    return
  }
  next()
}
