import { useAuth } from './AuthContext'
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
  type ReactNode,
} from 'react'
import type { Product } from '../types/product'

type CartLine = { product: Product; quantity: number }
type CartContextValue = {
  items: CartLine[]
  itemCount: number
  total: number
  addItem: (product: Product, quantity?: number) => void
  syncProducts: (products: Product[]) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
}
const CartContext = createContext<CartContextValue | null>(null)

const CART_STORAGE_KEY = 'nova_space_cart'

// same localStorage pattern as AuthContext/PreferencesContext, so the cart survives a refresh
function readStoredCart(): CartLine[] {
  const stored = localStorage.getItem(CART_STORAGE_KEY)
  if (!stored) return []
  try {
    return JSON.parse(stored) as CartLine[]
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const [items, setItems] = useState<CartLine[]>(readStoredCart)
  const syncProducts = useCallback((products: Product[]) => {
    const byId = new Map(products.map((product) => [product.id, product]))
    setItems((current) =>
      current.map((item) => ({
        ...item,
        product: byId.get(item.product.id) ?? { ...item.product, stock: 0, isActive: false },
      })),
    )
  }, [])

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const value = useMemo(
    () => ({
      items,
      syncProducts,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      total: items.reduce(
        (sum, item) => sum + (item.product.discountPrice ?? item.product.price) * item.quantity,
        0,
      ),
      // never let the cart hold more units than the product actually has in stock
      addItem: (product: Product, quantity = 1) =>
        setItems((current) => {
          if (isAdmin || !product.isActive || !Number.isInteger(quantity) || quantity <= 0)
            return current
          const existing = current.find((item) => item.product.id === product.id)
          if (existing)
            return current.map((item) =>
              item.product.id === product.id
                ? { product, quantity: Math.min(item.quantity + quantity, product.stock) }
                : item,
            )
          return product.stock > 0
            ? [...current, { product, quantity: Math.min(quantity, product.stock) }]
            : current
        }),
      removeItem: (productId: string) =>
        setItems((current) => current.filter((item) => item.product.id !== productId)),
      updateQuantity: (productId: string, quantity: number) =>
        setItems((current) => {
          if (quantity <= 0) return current.filter((item) => item.product.id !== productId)
          return current.map((item) =>
            item.product.id === productId
              ? { ...item, quantity: Math.min(quantity, item.product.stock) }
              : item,
          )
        }),
      clearCart: () => setItems([]),
    }),
    [items, syncProducts, isAdmin],
  )
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}
