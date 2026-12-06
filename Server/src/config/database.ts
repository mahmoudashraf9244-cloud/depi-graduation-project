import mongoose from 'mongoose'

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI

  if (!uri) {
    throw new Error('MONGODB_URI is required. Nova Space API does not run with demo data.')
  }

  await mongoose.connect(uri)
  console.log('MongoDB connected')
  return true
}
