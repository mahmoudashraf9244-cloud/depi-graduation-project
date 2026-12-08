import { rateLimit } from 'express-rate-limit'

export const loginRateLimiterOptions = {
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8' as const,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Try again later.' },
}

export const loginRateLimiter = rateLimit(loginRateLimiterOptions)
