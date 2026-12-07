import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { connectDatabase } from './config/database.js'
import productRoutes from './routes/productRoutes.js'
import orderRoutes from './routes/orderRoutes.js'
import authRoutes from './routes/authRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import { loginRateLimiter } from './middleware/rateLimiters.js'

const app = express()
const port = Number(process.env.PORT ?? 5000)
const configuredFrontendOrigin = process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173'
const allowedFrontendOrigins = new Set([
  configuredFrontendOrigin,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
])

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedFrontendOrigins.has(origin)) {
        callback(null, true)
        return
      }
      callback(new Error('Origin is not allowed by Nova Space API CORS policy'))
    },
  }),
)
app.use(express.json())

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', service: 'nova-space-api' })
})
app.use('/api/products', productRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/auth', loginRateLimiter, authRoutes)
app.use('/api/admin', adminRoutes)

async function startServer() {
  await connectDatabase()
  await new Promise<void>((resolve, reject) => {
    const server = app.listen(port, () => {
      console.log(`Nova Space API listening on http://localhost:${port}`)
      resolve()
    })
    server.once('error', reject)
  })
}

startServer().catch((error) => {
  if (error?.code === 'EADDRINUSE') {
    console.error(
      `Port ${port} is already in use. Stop the previous API process or choose another PORT in Server/.env.`,
    )
  } else {
    console.error('Unable to start Nova Space API:', error instanceof Error ? error.message : error)
  }
  process.exit(1)
})
