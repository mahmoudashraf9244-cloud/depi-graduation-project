import type { Request, Response } from 'express'
import { Order } from '../models/Order.js'
import { Product } from '../models/Product.js'

export async function getDashboardMetrics(_request: Request, response: Response) {
  const [productCount, lowStockCount, orderCount, statusBreakdown, sales, recentOrders] =
    await Promise.all([
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: true, stock: { $lte: 5 } }),
      Order.countDocuments(),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$total' } } },
      ]),
      Order.find().sort({ createdAt: -1 }).limit(5).lean(),
    ])
  response.json({
    data: {
      productCount,
      lowStockCount,
      orderCount,
      salesTotal: sales[0]?.total ?? 0,
      statusBreakdown,
      recentOrders,
    },
  })
}
