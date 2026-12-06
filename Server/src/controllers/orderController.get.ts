import type { Request, Response } from 'express'
import { Order } from '../models/Order.js'
import type { AuthenticatedRequest } from '../middleware/authMiddleware.js'

export async function getOrder(request: AuthenticatedRequest, response: Response) {
  const order = await Order.findById(request.params.orderId).lean()
  if (!order) {
    response.status(404).json({ message: 'Order not found' })
    return
  }
  if (order.userId && order.userId !== request.user?.userId && request.user?.role !== 'admin') {
    response.status(403).json({ message: 'You cannot access this order' })
    return
  }
  response.json({ data: order })
}
