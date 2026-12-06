import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../contexts/CartContext'
import { createOrder } from '../services/orderService'
import { usePreferences } from '../contexts/PreferencesContext'

export default function Checkout() {
  const { items, total, clearCart } = useCart()
  const { language } = usePreferences()
  const ar = language === 'ar'
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [orderId, setOrderId] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    const form = new FormData(event.currentTarget)
    if (!form.get('fullName') || !form.get('phone') || !form.get('address') || !form.get('city')) { setError('Please complete all shipping fields.'); return }
    setError(''); setIsSubmitting(true)
    try { const order = await createOrder({ products: items, shippingAddress: { fullName: String(form.get('fullName')), phone: String(form.get('phone')), address: String(form.get('address')), city: String(form.get('city')) } }); setOrderId(order._id); setSubmitted(true); clearCart() }
    catch (submitError) { setError(submitError instanceof Error ? submitError.message : 'Unable to create order.') }
    finally { setIsSubmitting(false) }
  }
  if (!items.length && !submitted) return <main><h1>{ar ? 'السلة فارغة' : 'Your cart is empty'}</h1><Link to="/products">{ar ? 'العودة للمنتجات' : 'Back to products'}</Link></main>
  if (submitted) return <main><p className="eyebrow">Order confirmed</p><h1>Thank you for your order</h1><p>Your order reference is {orderId}.</p><Link className="button button--primary" to="/products">Continue shopping</Link></main>
  return <main className="checkout-page"><div><p className="eyebrow">Secure checkout</p><h1>Shipping details</h1><form className="checkout-form" onSubmit={handleSubmit}><label>Full name<input required name="fullName" type="text" /></label><label>Phone<input required name="phone" type="tel" /></label><label>Address<input required name="address" type="text" /></label><label>City<input required name="city" type="text" /></label>{error && <p role="alert" className="form-error">{error}</p>}<button className="button button--primary" disabled={isSubmitting} type="submit">{isSubmitting ? 'Placing order...' : 'Confirm order'}</button></form></div><aside className="checkout-summary"><h2>Order summary</h2>{items.map(({ product, quantity }) => <p key={product.id}>{product.name} × {quantity}</p>)}<strong>Total: {total.toLocaleString()} EGP</strong></aside></main>
}
