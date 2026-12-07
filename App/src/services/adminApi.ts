import type { Product } from '../types/product'
import { invalidateProductsCache } from './productApi'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api'
function headers() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('nova_space_token') ?? ''}`,
  }
}
export async function fetchAdminProducts() {
  const response = await fetch(`${API_BASE_URL}/admin/products`, { headers: headers() })
  const payload = await response.json()
  if (!response.ok) throw new Error(payload.message ?? 'Unable to load products')
  return payload.data as Product[]
}
export async function createAdminProduct(
  input: Omit<Product, 'discountPrice'> & { discountPrice?: number | null },
) {
  const response = await fetch(`${API_BASE_URL}/admin/products`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(input),
  })
  const payload = await response.json()
  if (!response.ok) throw new Error(payload.message ?? 'Unable to create product')
  invalidateProductsCache()
  return payload.data as Product
}
export async function archiveAdminProduct(id: string) {
  const response = await fetch(`${API_BASE_URL}/admin/products/${id}`, {
    method: 'DELETE',
    headers: headers(),
  })
  const payload = await response.json()
  if (!response.ok) throw new Error(payload.message ?? 'Unable to archive product')
  invalidateProductsCache()
  return payload.data as Product
}
export async function restoreAdminProduct(id: string) {
  const response = await fetch(`${API_BASE_URL}/admin/products/${id}/restore`, {
    method: 'PATCH',
    headers: headers(),
  })
  const payload = await response.json()
  if (!response.ok) throw new Error(payload.message ?? 'Unable to restore product')
  invalidateProductsCache()
  return payload.data as Product
}
export async function updateAdminProduct(id: string, input: Partial<Product>) {
  const response = await fetch(`${API_BASE_URL}/admin/products/${id}`, {
    method: 'PATCH',
    headers: headers(),
    body: JSON.stringify(input),
  })
  const payload = await response.json()
  if (!response.ok) throw new Error(payload.message ?? 'Unable to update product')
  invalidateProductsCache()
  return payload.data as Product
}
