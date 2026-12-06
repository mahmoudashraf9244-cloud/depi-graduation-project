import type { Request, Response } from 'express'
import type { AuthenticatedRequest } from '../middleware/authMiddleware.js'
import mongoose from 'mongoose'
import { Order } from '../models/Order.js'
import { Product } from '../models/Product.js'
import { calculateOrderTotal, validateOrderQuantity } from '../services/orderRules.js'

export async function createOrder(request: AuthenticatedRequest, response: Response) {
  const { items, shippingAddress } = request.body as { items?: Array<{ productId: string; quantity: number }>; shippingAddress?: Record<string, string> }
  if (!Array.isArray(items) || items.length === 0 || !shippingAddress) {
    response.status(400).json({ message: 'Items and shippingAddress are required' })
    return
  }
  items.forEach((item) => validateOrderQuantity(item.quantity))
  const session = await mongoose.startSession()
  try {
    let createdOrder: unknown
    await session.withTransaction(async () => {
      const orderItems = []
      for (const item of items) {
        const product = await Product.findOneAndUpdate(
          { id: item.productId, isActive: true, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
          { new: true, session },
        )
        if (!product) throw new Error(`Insufficient stock for product ${item.productId}`)
        const unitPrice = product.discountPrice ?? product.price
        orderItems.push({ productId: product.id, nameSnapshot: product.name, unitPrice, quantity: item.quantity, lineTotal: unitPrice * item.quantity })
      }
      const subtotal = calculateOrderTotal(orderItems)
      const [order] = await Order.create([{ userId: request.user?.userId ?? null, items: orderItems, shippingAddress, subtotal, total: subtotal }], { session })
      createdOrder = order
    })
    response.status(201).json({ data: createdOrder })
  } catch (error) {
    response.status(409).json({ message: error instanceof Error ? error.message : 'Unable to create order' })
  } finally {
    await session.endSession()
  }
}
