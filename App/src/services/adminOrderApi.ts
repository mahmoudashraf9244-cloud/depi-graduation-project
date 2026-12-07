import type { Order } from '../types/order'
const API = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api'
const headers = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('nova_space_token') ?? ''}`,
})
type ApiOrder = Omit<Partial<Order>, 'shippingAddress'> & {
  _id?: string
  total?: number
  shippingAddress?: Partial<Order['shippingAddress']> & { addressLine?: string }
}
const mapOrder = (order: ApiOrder): Order =>
  ({
    ...order,
    id: order.id ?? order._id ?? '',
    totalAmount: order.totalAmount ?? order.total ?? 0,
    shippingAddress: {
      fullName: order.shippingAddress?.fullName ?? '',
      phone: order.shippingAddress?.phone ?? '',
      city: order.shippingAddress?.city ?? '',
      address: order.shippingAddress?.address ?? order.shippingAddress?.addressLine ?? '',
    },
    status: String(order.status).replace(/^./, (letter) => letter.toUpperCase()) as Order['status'],
  }) as Order
export async function fetchAdminOrders() {
  const response = await fetch(`${API}/admin/orders`, { headers: headers() })
  const payload = await response.json()
  if (!response.ok) throw new Error(payload.message ?? 'Unable to load orders')
  return (payload.data as ApiOrder[]).map(mapOrder)
}
export async function updateAdminOrderStatus(id: string, status: string) {
  const response = await fetch(`${API}/admin/orders/${id}/status`, {
    method: 'PATCH',
    headers: headers(),
    body: JSON.stringify({ status: status.toLowerCase() }),
  })
  const payload = await response.json()
  if (!response.ok) throw new Error(payload.message ?? 'Unable to update order')
  return mapOrder(payload.data)
}
