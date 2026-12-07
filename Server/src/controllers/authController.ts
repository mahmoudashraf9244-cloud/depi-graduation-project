import type { Request, Response } from 'express'
import { User } from '../models/User.js'
import { hashPassword } from '../services/passwordService.js'
import { verifyPassword } from '../services/passwordService.js'
import { createToken } from '../services/tokenService.js'

export async function register(request: Request, response: Response) {
  const { name, email, password } = request.body as {
    name?: string
    email?: string
    password?: string
  }
  if (!name?.trim() || !email?.trim() || !password || password.length < 8) {
    response
      .status(400)
      .json({ message: 'Name, email, and a password of at least 8 characters are required' })
    return
  }

  const normalizedEmail = email.trim().toLowerCase()
  const existingUser = await User.findOne({ email: normalizedEmail }).lean()
  if (existingUser) {
    response.status(409).json({ message: 'Email is already registered' })
    return
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: await hashPassword(password),
  })
  response.status(201).json({
    data: {
      token: createToken({ userId: user.id, role: user.role }),
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    },
  })
}

export async function login(request: Request, response: Response) {
  const { email, password } = request.body as { email?: string; password?: string }
  if (!email?.trim() || !password) {
    response.status(400).json({ message: 'Email and password are required' })
    return
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash')
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    response.status(401).json({ message: 'Invalid email or password' })
    return
  }
  response.json({
    data: {
      token: createToken({ userId: user.id, role: user.role }),
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    },
  })
}
