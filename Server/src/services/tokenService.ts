import jwt from 'jsonwebtoken'

export type AuthClaims = { userId: string; role: 'customer' | 'admin' }

function getSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET must be at least 32 characters')
  return secret
}

export function createToken(claims: AuthClaims) {
  return jwt.sign(claims, getSecret(), { expiresIn: '2h' })
}

export function verifyToken(token: string) {
  return jwt.verify(token, getSecret()) as AuthClaims
}
