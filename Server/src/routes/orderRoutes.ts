import { Router } from 'express'
import { createOrder } from '../controllers/orderController.js'
import { cancelOrder } from '../controllers/orderController.cancel.js'
import { getOrder } from '../controllers/orderController.get.js'
import { authMiddleware, optionalAuthMiddleware } from '../middleware/authMiddleware.js'

const orderRoutes = Router()
orderRoutes.post('/', optionalAuthMiddleware, createOrder)
orderRoutes.patch('/:orderId/cancel', authMiddleware, cancelOrder)
orderRoutes.get('/:orderId', authMiddleware, getOrder)
export default orderRoutes
