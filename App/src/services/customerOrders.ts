export type CustomerOrder = {
  _id: string
  userId: string | null
  status: string
  createdAt: string
  total: number
  items: {
    productId: string
    nameSnapshot: string
    unitPrice: number
    quantity: number
    lineTotal: number
  }[]
  shippingAddress: { fullName: string; phone: string; city: string; addressLine: string }
}

const base = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api'

async function orderRequest<T>(path: string, method = 'GET'): Promise<T> {
  const response = await fetch(`${base}/orders${path}`, {
    method,
    headers: { Authorization: `Bearer ${localStorage.getItem('nova_space_token') ?? ''}` },
  })
  const payload = (await response.json()) as { data?: T; message?: string }
  if (!response.ok || !payload.data) throw new Error(payload.message ?? 'Unable to load orders')
  return payload.data
}

export const fetchCustomerOrder = (id: string) =>
  orderRequest<CustomerOrder>(`/${encodeURIComponent(id)}`)
export const cancelCustomerOrder = (id: string) =>
  orderRequest<CustomerOrder>(`/${encodeURIComponent(id)}/cancel`, 'PATCH')

export function readGuestReceipt(id: string): CustomerOrder | null {
  try {
    const order = JSON.parse(
      sessionStorage.getItem(`nova_space_receipt_${id}`) ??
        sessionStorage.getItem('nova_space_receipt') ??
        'null',
    ) as CustomerOrder | null
    return order?._id === id && order.userId === null ? order : null
  } catch {
    return null
  }
}

export function saveGuestReceipt(order: CustomerOrder) {
  sessionStorage.setItem(`nova_space_receipt_${order._id}`, JSON.stringify(order))
}
