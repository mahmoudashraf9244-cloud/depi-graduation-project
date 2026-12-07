import type { Request, Response } from 'express'
import { Product } from '../models/Product.js'

export async function listProducts(_request: Request, response: Response) {
  const category = _request.query.category as string | undefined
  const databaseProducts = await Product.find({
    isActive: true,
    ...(category ? { category } : {}),
  }).lean()
  response.json({ data: databaseProducts, count: databaseProducts.length })
}

export async function getProduct(request: Request, response: Response) {
  const databaseProduct = await Product.findOne({
    id: request.params.productId,
    isActive: true,
  }).lean()
  if (!databaseProduct) {
    response.status(404).json({ message: 'Product not found' })
    return
  }
  response.json({ data: databaseProduct })
}
