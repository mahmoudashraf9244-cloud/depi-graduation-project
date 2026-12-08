import ProductImage from '../components/ProductImage'
import { useAuth } from '../contexts/AuthContext'
import { Navigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { useCart } from '../contexts/CartContext'
import Button from '../components/Button'
import { usePreferences } from '../contexts/PreferencesContext'

function Cart() {
  const { items, total, removeItem, updateQuantity } = useCart()
  const { user } = useAuth()
  const { language } = usePreferences()
  const ar = language === 'ar'
  if (user?.role === 'admin') return <Navigate to="/" replace />
  if (!items.length)
    return (
      <main>
        <h1>{ar ? 'السلة فارغة' : 'Your cart is empty'}</h1>
        <Link to="/products">{ar ? 'متابعة التسوق' : 'Continue shopping'}</Link>
      </main>
    )
  return (
    <main>
      <h1>{ar ? 'سلة التسوق' : 'Your cart'}</h1>
      <div className="cart-list">
        {items.map(({ product, quantity }) => (
          <article className="cart-line" key={product.id}>
            <Link className="cart-line__image" to={`/products/${product.id}`}>
              <ProductImage src={product.imageUrl} alt="" sizes="100px" />
            </Link>
            <div>
              <Link className="cart-line__name" to={`/products/${product.id}`}>
                <h2>{product.name}</h2>
              </Link>
              <div className="cart-line__quantity">
                <Button
                  type="button"
                  variant="quiet"
                  aria-label={ar ? 'إنقاص الكمية' : 'Decrease quantity'}
                  onClick={() => updateQuantity(product.id, quantity - 1)}
                >
                  −
                </Button>
                <span>
                  {ar ? 'الكمية' : 'Quantity'}: {quantity}
                </span>
                <Button
                  type="button"
                  variant="quiet"
                  disabled={quantity >= product.stock}
                  aria-label={ar ? 'زيادة الكمية' : 'Increase quantity'}
                  onClick={() => updateQuantity(product.id, quantity + 1)}
                >
                  +
                </Button>
              </div>
            </div>
            <div>
              <p>{((product.discountPrice ?? product.price) * quantity).toLocaleString()} EGP</p>
              <Button type="button" variant="quiet" onClick={() => removeItem(product.id)}>
                {ar ? 'إزالة' : 'Remove'}
              </Button>
            </div>
          </article>
        ))}
      </div>
      <h2>
        {ar ? `الإجمالي: ${total.toLocaleString()} ج.م` : `Total: ${total.toLocaleString()} EGP`}
      </h2>
      <Link className="button button--primary" to="/checkout">
        {ar ? 'إتمام الشراء' : 'Go to checkout'}
      </Link>
    </main>
  )
}

export default Cart
