import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { Product } from '../types/product'

type CartLine = { product: Product; quantity: number }
type CartContextValue = { items: CartLine[]; itemCount: number; total: number; addItem: (product: Product) => void; removeItem: (productId: string) => void; clearCart: () => void }
const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([])
  const value = useMemo(() => ({
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    total: items.reduce((sum, item) => sum + (item.product.discountPrice ?? item.product.price) * item.quantity, 0),
    addItem: (product: Product) => setItems((current) => {
      const existing = current.find((item) => item.product.id === product.id)
      if (existing) return current.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      return [...current, { product, quantity: 1 }]
    }),
    removeItem: (productId: string) => setItems((current) => current.filter((item) => item.product.id !== productId)),
    clearCart: () => setItems([]),
  }), [items])
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}
