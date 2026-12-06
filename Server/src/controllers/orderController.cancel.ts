import type { Request, Response } from 'express'
import mongoose from 'mongoose'
import { Order } from '../models/Order.js'
import { Product } from '../models/Product.js'
import type { AuthenticatedRequest } from '../middleware/authMiddleware.js'

export async function cancelOrder(request: AuthenticatedRequest, response: Response) {
  const session = await mongoose.startSession()
  try {
    let cancelledOrder: unknown
    await session.withTransaction(async () => {
      const order = await Order.findById(request.params.orderId).session(session)
      if (!order) throw new Error('Order not found')
      if (order.userId && order.userId !== request.user?.userId && request.user?.role !== 'admin') throw new Error('You cannot cancel this order')
      if (!['pending', 'processing'].includes(order.status)) throw new Error('Order cannot be cancelled')

      for (const item of order.items) {
        await Product.findOneAndUpdate({ id: item.productId }, { $inc: { stock: item.quantity } }, { session })
      }
      order.status = 'cancelled'
      cancelledOrder = await order.save({ session })
    })
    response.json({ data: cancelledOrder })
  } catch (error) {
    response.status(409).json({ message: error instanceof Error ? error.message : 'Unable to cancel order' })
  } finally {
    await session.endSession()
  }
}
