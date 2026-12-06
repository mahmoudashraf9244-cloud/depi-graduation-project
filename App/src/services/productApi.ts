import type { Product } from '../types/product'

type ProductsResponse = { data: Product[]; count: number }

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api'
let productsCache: Product[] | null = null

export async function fetchProducts(): Promise<Product[]> {
  if (productsCache) return productsCache
  const response = await fetch(`${API_BASE_URL}/products`)
  if (!response.ok) throw new Error('Unable to load products')
  const payload = (await response.json()) as ProductsResponse
  productsCache = payload.data
  return productsCache
}

export async function fetchProduct(productId: string): Promise<Product> {
  const cachedProduct = productsCache?.find((product) => product.id === productId)
  if (cachedProduct) return cachedProduct
  const response = await fetch(`${API_BASE_URL}/products/${productId}`)
  if (!response.ok) throw new Error('Product not found')
  const payload = (await response.json()) as { data: Product }
  if (productsCache) productsCache = productsCache.map((product) => product.id === productId ? payload.data : product)
  return payload.data
}
