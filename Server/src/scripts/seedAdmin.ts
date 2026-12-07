import 'dotenv/config'
import mongoose from 'mongoose'
import { User } from '../models/User.js'
import { hashPassword } from '../services/passwordService.js'

const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD)
  throw new Error('MONGODB_URI, ADMIN_EMAIL, and ADMIN_PASSWORD are required')
if (ADMIN_PASSWORD.length < 8) throw new Error('ADMIN_PASSWORD must be at least 8 characters')
await mongoose.connect(MONGODB_URI)
await User.updateOne(
  { email: ADMIN_EMAIL.toLowerCase() },
  {
    $set: {
      name: 'Nova Space Admin',
      email: ADMIN_EMAIL.toLowerCase(),
      passwordHash: await hashPassword(ADMIN_PASSWORD),
      role: 'admin',
    },
  },
  { upsert: true },
)
console.log('Admin user is ready')
await mongoose.disconnect()
