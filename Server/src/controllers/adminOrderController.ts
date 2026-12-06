import type { AuthenticatedRequest } from '../middleware/authMiddleware.js'
import type { Response } from 'express'
import { Order } from '../models/Order.js'

export async function listAdminOrders(_request: AuthenticatedRequest, response: Response) {
  response.json({ data: await Order.find().sort({ createdAt: -1 }).lean() })
}

export async function updateAdminOrderStatus(request: AuthenticatedRequest, response: Response) {
  const allowed = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
  if (!allowed.includes(request.body.status)) { response.status(400).json({ message: 'Invalid order status' }); return }
  const order = await Order.findByIdAndUpdate(request.params.orderId, { $set: { status: request.body.status } }, { new: true, runValidators: true })
  if (!order) { response.status(404).json({ message: 'Order not found' }); return }
  response.json({ data: order })
}
