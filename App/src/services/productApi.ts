import type { Product } from '../types/product'

type ProductsResponse = { data: Product[]; count: number }

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api'
let productsRequest: Promise<Product[]> | null = null

export async function fetchProducts(): Promise<Product[]> {
  if (productsRequest) return productsRequest
  const request = fetch(`${API_BASE_URL}/products`).then(async (response) => {
    if (!response.ok) throw new Error('Unable to load products')
    const payload = (await response.json()) as ProductsResponse
    return payload.data
  })
  productsRequest = request
  try {
    return await request
  } finally {
    if (productsRequest === request) productsRequest = null
  }
}

// call after any admin create/update/archive so the next fetchProducts() gets fresh data
export function invalidateProductsCache() {
  productsRequest = null
}

export async function fetchProduct(productId: string): Promise<Product> {
  const response = await fetch(`${API_BASE_URL}/products/${productId}`)
  if (!response.ok) throw new Error('Product not found')
  const payload = (await response.json()) as { data: Product }
  return payload.data
}
