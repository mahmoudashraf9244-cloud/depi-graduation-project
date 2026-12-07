import type { Response } from 'express'
import type { AuthenticatedRequest } from '../middleware/authMiddleware.js'
import { Product } from '../models/Product.js'

function productInput(body: Record<string, unknown>) {
  return {
    id: String(body.id ?? '').trim(),
    name: String(body.name ?? '').trim(),
    sku: String(body.sku ?? '').trim(),
    description: String(body.description ?? '').trim(),
    category: String(body.category ?? '').trim(),
    imageUrl: String(body.imageUrl ?? '').trim(),
    price: Number(body.price),
    discountPrice: body.discountPrice == null ? null : Number(body.discountPrice),
    stock: Number(body.stock),
    isActive: body.isActive !== false,
  }
}

export async function createProduct(request: AuthenticatedRequest, response: Response) {
  const input = productInput(request.body)
  if (
    !input.id ||
    !input.name ||
    !input.sku ||
    !input.category ||
    !input.imageUrl ||
    !Number.isFinite(input.price) ||
    !Number.isInteger(input.stock) ||
    input.stock < 0
  ) {
    response.status(400).json({ message: 'Invalid product data' })
    return
  }
  try {
    response.status(201).json({ data: await Product.create(input) })
  } catch {
    response.status(409).json({ message: 'Product id or sku already exists' })
  }
}

export async function updateProduct(request: AuthenticatedRequest, response: Response) {
  const input = productInput(request.body)
  const product = await Product.findOneAndUpdate(
    { id: request.params.productId },
    { $set: input },
    { new: true, runValidators: true },
  )
  if (!product) {
    response.status(404).json({ message: 'Product not found' })
    return
  }
  response.json({ data: product })
}

export async function archiveProduct(request: AuthenticatedRequest, response: Response) {
  const product = await Product.findOneAndUpdate(
    { id: request.params.productId },
    { $set: { isActive: false } },
    { new: true },
  )
  if (!product) {
    response.status(404).json({ message: 'Product not found' })
    return
  }
  response.json({ data: product })
}

export async function listAdminProducts(_request: AuthenticatedRequest, response: Response) {
  const products = await Product.find().sort({ createdAt: -1 }).lean()
  response.json({ data: products, count: products.length })
}

export async function restoreProduct(request: AuthenticatedRequest, response: Response) {
  const product = await Product.findOneAndUpdate(
    { id: request.params.productId },
    { $set: { isActive: true } },
    { new: true },
  )
  if (!product) {
    response.status(404).json({ message: 'Product not found' })
    return
  }
  response.json({ data: product })
}
