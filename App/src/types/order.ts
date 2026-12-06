export type OrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'

export type OrderItem = {
  productId: string
  productName: string
  sku: string
  quantity: number
  unitPrice: number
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
