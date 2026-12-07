import { Router } from 'express'
import {
  archiveProduct,
  createProduct,
  listAdminProducts,
  restoreProduct,
  updateProduct,
} from '../controllers/adminProductController.js'
import { adminMiddleware, authMiddleware } from '../middleware/authMiddleware.js'
import { listAdminOrders, updateAdminOrderStatus } from '../controllers/adminOrderController.js'
import { getDashboardMetrics } from '../controllers/adminDashboardController.js'

const adminRoutes = Router()
adminRoutes.use(authMiddleware, adminMiddleware)
adminRoutes.get('/dashboard', getDashboardMetrics)
adminRoutes.get('/products', listAdminProducts)
adminRoutes.post('/products', createProduct)
adminRoutes.patch('/products/:productId', updateProduct)
adminRoutes.delete('/products/:productId', archiveProduct)
adminRoutes.patch('/products/:productId/restore', restoreProduct)
adminRoutes.get('/orders', listAdminOrders)
adminRoutes.patch('/orders/:orderId/status', updateAdminOrderStatus)
export default adminRoutes
