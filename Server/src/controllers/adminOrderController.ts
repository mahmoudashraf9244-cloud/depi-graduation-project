import type { AuthenticatedRequest } from '../middleware/authMiddleware.js'
import type { Response } from 'express'
import { Order } from '../models/Order.js'
import { transitionOrderStatus } from '../services/orderWorkflow.js'

export async function listAdminOrders(_request: AuthenticatedRequest, response: Response) {
  response.json({ data: await Order.find().sort({ createdAt: -1 }).lean() })
}

export async function updateAdminOrderStatus(request: AuthenticatedRequest, response: Response) {
  const allowed = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
  if (!allowed.includes(request.body.status)) {
    response.status(400).json({ message: 'Invalid order status' })
    return
  }
  try {
    const order = await transitionOrderStatus(
      String(request.params.orderId),
      request.body.status,
      request.user,
    )
    response.json({ data: order })
  } catch (error) {
    response
      .status(409)
      .json({ message: error instanceof Error ? error.message : 'Unable to update order' })
  }
}
