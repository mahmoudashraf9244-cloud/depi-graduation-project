import type { Request, Response } from 'express'
import { Order } from '../models/Order.js'
import type { AuthenticatedRequest } from '../middleware/authMiddleware.js'
import mongoose from 'mongoose'
import { canAccessOrder } from '../services/orderAccess.js'

export async function getOrder(request: AuthenticatedRequest, response: Response) {
  if (!mongoose.isValidObjectId(request.params.orderId)) {
    response.status(400).json({ message: 'Invalid order reference' })
    return
  }
  const order = await Order.findById(request.params.orderId).lean()
  if (!order) {
    response.status(404).json({ message: 'Order not found' })
    return
  }
  if (!canAccessOrder(order.userId, request.user)) {
    response.status(403).json({ message: 'You cannot access this order' })
    return
  }
  response.json({ data: order })
}
