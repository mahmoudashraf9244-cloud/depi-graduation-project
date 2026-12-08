import ProductImage from '../components/ProductImage'
import { useAuth } from '../contexts/AuthContext'
import { Navigate } from 'react-router-dom'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../contexts/CartContext'
import { createOrder } from '../services/orderService'
import { usePreferences } from '../contexts/PreferencesContext'
import { fetchProducts, invalidateProductsCache } from '../services/productApi'
import { saveGuestReceipt } from '../services/customerOrders'

export default function Checkout() {
  const navigate = useNavigate()
  const { items, total, clearCart, syncProducts } = useCart()
  const { user } = useAuth()
  const { language } = usePreferences()
  const ar = language === 'ar'
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [ready, setReady] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const initialItems = useRef(items)
  const unavailable = items.some(
    ({ product, quantity }) => !product.isActive || quantity > product.stock,
  )

  useEffect(() => {
    if (user?.role === 'admin' || !initialItems.current.length) return
    let active = true
    fetchProducts()
      .then((products) => {
        if (!active) return
        const changed = initialItems.current.some(({ product }) => {
          const current = products.find((item) => item.id === product.id)
          return (
            current &&
            (current.discountPrice ?? current.price) !== (product.discountPrice ?? product.price)
          )
        })
        syncProducts(products)
        if (changed)
          setNotice(
            ar
              ? 'تم تحديث الأسعار. راجع الإجمالي قبل تأكيد الطلب.'
              : 'Prices have been updated. Review the total before confirming.',
          )
        setReady(true)
      })
      .catch(() => {
        if (active)
          setError(
            ar
              ? 'تعذر التحقق من الأسعار والمخزون. حدّث الصفحة للمحاولة مجددًا.'
              : 'Unable to verify prices and stock. Refresh the page to try again.',
          )
      })
    return () => {
      active = false
    }
  }, [syncProducts, ar, user?.role])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting || !ready || unavailable) return
    const form = new FormData(event.currentTarget)
    if (!form.get('fullName') || !form.get('phone') || !form.get('address') || !form.get('city')) {
      setError(ar ? 'من فضلك أكمل بيانات الشحن.' : 'Please complete all shipping fields.')
      return
    }
    setError('')
    setIsSubmitting(true)
    try {
      const products = await fetchProducts()
      const changed = items.some(({ product, quantity }) => {
        const current = products.find((item) => item.id === product.id)
        return (
          !current ||
          !current.isActive ||
          current.stock < quantity ||
          (current.discountPrice ?? current.price) !== (product.discountPrice ?? product.price)
        )
      })
      syncProducts(products)
      if (changed) {
        setNotice(
          ar
            ? 'تغير السعر أو المخزون. راجع الملخص قبل التأكيد مرة أخرى.'
            : 'Prices or stock have changed. Review the summary before confirming again.',
        )
        return
      }
      const order = await createOrder({
        products: items,
        shippingAddress: {
          fullName: String(form.get('fullName')),
          phone: String(form.get('phone')),
          address: String(form.get('address')),
          city: String(form.get('city')),
        },
      })
      if (!order.userId) saveGuestReceipt(order)
      invalidateProductsCache()
      clearCart()
      navigate(`/orders/${order._id}`)
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : ar
            ? 'تعذر إنشاء الطلب.'
            : 'Unable to create order.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (user?.role === 'admin') return <Navigate to="/" replace />
  if (!items.length) {
    return (
      <main className="state-page">
        <h1>{ar ? 'السلة فارغة' : 'Your cart is empty'}</h1>
        <Link className="button button--primary" to="/products">
          {ar ? 'العودة للمنتجات' : 'Back to products'}
        </Link>
      </main>
    )
  }

  return (
    <main className="checkout-page">
      <div>
        <p className="eyebrow">{ar ? 'إتمام الطلب' : 'Checkout'}</p>
        <h1>{ar ? 'بيانات الشحن' : 'Shipping details'}</h1>
        <form className="checkout-form" onSubmit={handleSubmit}>
          <label>
            {ar ? 'الاسم بالكامل' : 'Full name'}
            <input required name="fullName" type="text" />
          </label>
          <label>
            {ar ? 'رقم الهاتف' : 'Phone'}
            <input
              required
              name="phone"
              type="tel"
              pattern="\+?[0-9 \(\)\-]{7,20}"
              title={
                ar
                  ? 'أدخل رقم هاتف صحيحًا من 7 إلى 20 حرفًا.'
                  : 'Enter a valid phone number (7–20 characters).'
              }
            />
          </label>
          <label>
            {ar ? 'العنوان' : 'Address'}
            <input required name="address" type="text" />
          </label>
          <label>
            {ar ? 'المدينة' : 'City'}
            <input required name="city" type="text" />
          </label>
          {!ready && !error && (
            <p role="status">
              {ar ? 'جاري التحقق من الأسعار والمخزون…' : 'Checking prices and stock…'}
            </p>
          )}
          {notice && <p role="status">{notice}</p>}
          {unavailable && (
            <p role="alert">
              {ar ? 'بعض الكميات لم تعد متاحة.' : 'Some quantities are no longer available.'}{' '}
              <Link to="/cart">{ar ? 'راجع السلة' : 'Review your cart'}</Link>
            </p>
          )}
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          <button
            className="button button--primary"
            disabled={isSubmitting || !ready || unavailable}
            type="submit"
          >
            {isSubmitting
              ? ar
                ? 'جاري تنفيذ الطلب...'
                : 'Placing order...'
              : ar
                ? 'تأكيد الطلب'
                : 'Confirm order'}
          </button>
        </form>
      </div>
      <aside className="checkout-summary">
        <h2>{ar ? 'ملخص الطلب' : 'Order summary'}</h2>
        <ul className="checkout-summary__items">
          {items.map(({ product, quantity }) => (
            <li key={product.id}>
              <ProductImage src={product.imageUrl} alt="" sizes="100px" />
              <div>
                <span>{product.name}</span>
                <small>
                  {ar ? 'الكمية' : 'Qty'} {quantity}
                </small>
              </div>
              <b>
                {((product.discountPrice ?? product.price) * quantity).toLocaleString()}{' '}
                {ar ? 'ج.م' : 'EGP'}
              </b>
            </li>
          ))}
        </ul>
        <div className="checkout-summary__total">
          <span>{ar ? 'الإجمالي' : 'Total'}</span>
          <strong>
            {total.toLocaleString()} {ar ? 'ج.م' : 'EGP'}
          </strong>
        </div>
      </aside>
    </main>
  )
}
