export type OrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'

// field names must match Server/src/models/Order.ts's orderItemSchema
export type OrderItem = {
  productId: string
  nameSnapshot: string
  quantity: number
  unitPrice: number
  lineTotal: number
}

export type ShippingAddress = {
  fullName: string
  phone: string
  address: string
  city: string
}

export type Order = {
  id: string
  userId: string
  items: OrderItem[]
  shippingAddress: ShippingAddress
  currency: 'EGP'
  totalAmount: number
  status: OrderStatus
  createdAt: string
}
