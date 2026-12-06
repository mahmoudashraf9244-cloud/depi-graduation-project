export type Product = {
  id: string
  name: string
  sku: string
  description: string
  category: string
  imageUrl: string
  price: number
  discountPrice: number | null
  stock: number
  isActive: boolean
}

export type ProductStatus = 'active' | 'inactive'
