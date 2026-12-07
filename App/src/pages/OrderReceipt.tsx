import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { usePreferences } from '../contexts/PreferencesContext'
import {
  cancelCustomerOrder,
  fetchCustomerOrder,
  readGuestReceipt,
  type CustomerOrder,
} from '../services/customerOrders'
import { invalidateProductsCache } from '../services/productApi'
import { formatPriceNumber, orderReference } from '../utils/display'
import './OrderReceipt.css'

export default function OrderReceipt() {
  const { orderId } = useParams()
  const { user } = useAuth()
  if (user?.role === 'admin') return <Navigate to="/admin/orders" replace />
  return <OrderContent key={`${user?.id ?? 'guest'}-${orderId ?? 'all'}`} orderId={orderId} />
}

function OrderContent({ orderId }: { orderId?: string }) {
  const { user } = useAuth()
  const { language } = usePreferences()
  const ar = language === 'ar'
  const [orders, setOrders] = useState<CustomerOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelling, setCancelling] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const currency = ar ? 'ج.م' : 'EGP'
  const labels: Record<string, string> = ar
    ? {
        pending: 'قيد الانتظار',
        processing: 'قيد التجهيز',
        shipped: 'تم الشحن',
        delivered: 'تم التسليم',
        cancelled: 'ملغي',
      }
    : {
        pending: 'Pending',
        processing: 'Processing',
        shipped: 'Shipped',
        delivered: 'Delivered',
        cancelled: 'Cancelled',
      }

  useEffect(() => {
    let active = true
    const receipt = orderId ? readGuestReceipt(orderId) : null
    const request = receipt
      ? Promise.resolve([receipt])
      : user && orderId
        ? fetchCustomerOrder(orderId).then((order) => [order])
        : Promise.resolve([])
    request
      .then((data) => {
        if (active) setOrders(data)
      })
      .catch((e: unknown) => {
        if (active) setError(e instanceof Error ? e.message : 'Unable to load orders')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [orderId, user])

  async function cancelOrder(order: CustomerOrder) {
    setCancelling(true)
    setError('')
    try {
      const updated = await cancelCustomerOrder(order._id)
      setOrders([updated])
      setConfirmCancel(false)
      invalidateProductsCache()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to cancel order')
    } finally {
      setCancelling(false)
    }
  }

  return (
    <main className="customer-orders">
      <Link className="orders-back" to="/products">
        {ar ? 'متابعة التسوق' : 'Continue shopping'}
      </Link>
      <h1>{ar ? 'تفاصيل الطلب' : 'Order details'}</h1>
      {loading && <p role="status">{ar ? 'جاري تحميل الطلبات…' : 'Loading orders…'}</p>}
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      {!loading && !user && orders.length === 0 && (
        <p>
          {ar ? 'سجل دخولك لعرض طلباتك.' : 'Log in to view your orders.'}{' '}
          <Link to="/login">{ar ? 'تسجيل الدخول' : 'Log in'}</Link>
        </p>
      )}
      {!loading && user && !error && orders.length === 0 && (
        <p>
          {ar ? 'ليس لديك طلبات بعد.' : 'You have no orders yet.'}{' '}
          <Link to="/products">{ar ? 'تصفح المنتجات' : 'Browse products'}</Link>
        </p>
      )}
      <div className="customer-orders__list">
        {orders.map((order) => (
          <article className="customer-order" key={order._id}>
            <header className="customer-order__heading">
              <div>
                <h2>
                  {orderId ? (
                    orderReference(order._id)
                  ) : (
                    <Link to={`/orders/${order._id}`}>{orderReference(order._id)}</Link>
                  )}
                </h2>
                <time dateTime={order.createdAt}>
                  {new Date(order.createdAt).toLocaleDateString(ar ? 'ar-EG' : 'en-GB')}
                </time>
              </div>
              <span className={`customer-order__status customer-order__status--${order.status}`}>
                {labels[order.status] ?? order.status}
              </span>
            </header>
            <ul className="customer-order__items">
              {order.items.map((item, index) => (
                <li key={`${item.productId}-${index}`}>
                  <div>
                    <Link to={`/products/${item.productId}`}>{item.nameSnapshot}</Link>
                    <small>
                      {ar ? 'الكمية' : 'Quantity'}: {formatPriceNumber(item.quantity, language)}
                    </small>
                  </div>
                  <bdi>
                    {formatPriceNumber(item.lineTotal, language)} {currency}
                  </bdi>
                </li>
              ))}
            </ul>
            <div className="customer-order__total">
              <span>{ar ? 'الإجمالي' : 'Total'}</span>
              <strong>
                <bdi>
                  {formatPriceNumber(order.total, language)} {currency}
                </bdi>
              </strong>
            </div>
            {orderId && (
              <section className="customer-order__shipping">
                <h3>{ar ? 'بيانات الشحن' : 'Shipping details'}</h3>
                <p>
                  {order.shippingAddress.fullName}
                  <br />
                  {order.shippingAddress.addressLine}
                  <br />
                  {order.shippingAddress.city}
                  <br />
                  <bdi>{order.shippingAddress.phone}</bdi>
                </p>
              </section>
            )}
            {orderId &&
              user?.id === order.userId &&
              ['pending', 'processing'].includes(order.status) && (
                <div className="customer-order__cancel">
                  {confirmCancel ? (
                    <>
                      <p>
                        {ar
                          ? 'هل تريد إلغاء الطلب وإعادة المنتجات إلى المخزون؟'
                          : 'Cancel this order and return the items to stock?'}
                      </p>
                      <button
                        className="button button--ghost"
                        disabled={cancelling}
                        onClick={() => {
                          void cancelOrder(order)
                        }}
                      >
                        {cancelling
                          ? ar
                            ? 'جاري الإلغاء…'
                            : 'Cancelling…'
                          : ar
                            ? 'تأكيد الإلغاء'
                            : 'Confirm cancellation'}
                      </button>
                      <button
                        className="button button--quiet"
                        disabled={cancelling}
                        onClick={() => setConfirmCancel(false)}
                      >
                        {ar ? 'الاحتفاظ بالطلب' : 'Keep order'}
                      </button>
                    </>
                  ) : (
                    <button className="button button--ghost" onClick={() => setConfirmCancel(true)}>
                      {ar ? 'إلغاء الطلب' : 'Cancel order'}
                    </button>
                  )}
                </div>
              )}
            {!order.userId && (
              <p className="customer-order__note">
                {ar
                  ? 'احتفظ برقم الطلب. إيصال الزائر متاح في جلسة المتصفح الحالية.'
                  : 'Keep your order reference. This guest receipt is available in the current browser session.'}
              </p>
            )}
          </article>
        ))}
      </div>
    </main>
  )
}
