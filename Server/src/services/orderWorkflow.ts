import mongoose from 'mongoose'
import { Order } from '../models/Order.js'
import { Product } from '../models/Product.js'
import { canAccessOrder, canTransitionOrder, type OrderActor } from './orderAccess.js'

export async function transitionOrderStatus(orderId: string, status: string, actor?: OrderActor) {
  if (!mongoose.isValidObjectId(orderId)) throw new Error('Invalid order reference')
  const session = await mongoose.startSession()
  try {
    return await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session)
      if (!order) throw new Error('Order not found')
      if (!canAccessOrder(order.userId, actor)) throw new Error('You cannot access this order')
      if (actor?.role !== 'admin' && status !== 'cancelled')
        throw new Error('Only an admin can update fulfillment status')
      if (!canTransitionOrder(order.status, status))
        throw new Error(`Cannot change order status from ${order.status} to ${status}`)
      if (order.status === status) return order
      if (status === 'cancelled') {
        for (const item of order.items) {
          await Product.updateOne(
            { id: item.productId },
            { $inc: { stock: item.quantity } },
            { session },
          )
        }
      }
      order.status = status as typeof order.status
      return order.save({ session })
    })
  } finally {
    await session.endSession()
  }
}
