import { useEffect, useState } from 'react'
import { fetchAdminOrders, updateAdminOrderStatus } from '../services/adminOrderApi'
import type { Order } from '../types/order'
import { orderReference } from '../utils/display'
import { usePreferences } from '../contexts/PreferencesContext'

const statuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']
const nextStatuses: Record<string, string[]> = {
  Pending: ['Processing', 'Cancelled'],
  Processing: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState('')
  const { language } = usePreferences()
  const ar = language === 'ar'
  const t = {
    administration: ar ? 'الإدارة' : 'Administration',
    title: ar ? 'إدارة الطلبات' : 'Order management',
    intro: ar
      ? 'راجع طلبات العملاء وحدّث حالة التنفيذ.'
      : 'Review customer orders and update fulfillment status.',
    loading: ar ? 'جاري تحميل الطلبات' : 'Loading orders',
    empty: ar ? 'لم يتم إنشاء أي طلبات حتى الآن.' : 'No orders have been placed yet.',
    customer: ar ? 'طلب عميل' : 'Customer order',
    items: ar ? 'منتجات الطلب' : 'Order items',
    single: ar ? 'منتج واحد' : 'Single item order',
    more: ar ? 'منتجات إضافية' : 'more item(s)',
    reference: ar ? 'مرجع' : 'Reference',
    status: ar ? 'الحالة' : 'Status',
    updated: ar ? 'تم تحديث حالة الطلب' : 'Order status updated',
    updateError: ar ? 'تعذر تحديث الطلب' : 'Unable to update order',
    loadError: ar ? 'تعذر تحميل الطلبات' : 'Unable to load orders',
    guest: ar ? 'عميل زائر' : 'Guest customer',
  }
  const statusLabels: Record<string, string> = {
    Pending: ar ? 'قيد الانتظار' : 'Pending',
    Processing: ar ? 'قيد التجهيز' : 'Processing',
    Shipped: ar ? 'تم الشحن' : 'Shipped',
    Delivered: ar ? 'تم التسليم' : 'Delivered',
    Cancelled: ar ? 'ملغي' : 'Cancelled',
  }
  useEffect(() => {
    fetchAdminOrders()
      .then(setOrders)
      .catch(() => setMessage(language === 'ar' ? 'تعذر تحميل الطلبات' : 'Unable to load orders'))
      .finally(() => setLoading(false))
  }, [language])
  async function changeStatus(id: string, status: string) {
    setSavingId(id)
    try {
      const updated = await updateAdminOrderStatus(id, status)
      setOrders((current) =>
        current.map((order) => (order.id === id ? { ...order, status: updated.status } : order)),
      )
      setMessage(t.updated)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t.updateError)
    } finally {
      setSavingId('')
    }
  }
  return (
    <main className="admin-page">
      <p className="eyebrow">{t.administration}</p>
      <h1>{t.title}</h1>
      <p>{t.intro}</p>
      {message && (
        <p role="status" className="admin-alert">
          {message}
        </p>
      )}
      {loading && (
        <div className="loading-skeleton" role="status" aria-label={t.loading}>
          <span />
          <span />
          <span />
        </div>
      )}
      {!loading && !orders.length && <p role="status">{t.empty}</p>}
      {!loading && orders.length > 0 && (
        <section className="admin-orders-list">
          {orders.map((order) => {
            const firstItem = order.items?.[0]
            const customer = order.shippingAddress?.fullName || t.guest
            return (
              <article className="admin-order-card" key={order.id}>
                <div className="admin-order-card__top">
                  <div>
                    <span className="admin-card-label">{t.customer}</span>
                    <h2>{firstItem?.nameSnapshot || t.items}</h2>
                    <p>
                      {firstItem && order.items.length > 1
                        ? `+ ${order.items.length - 1} ${t.more}`
                        : t.single}{' '}
                      · {customer}
                    </p>
                  </div>
                  <strong>{Number(order.totalAmount ?? 0).toLocaleString()} EGP</strong>
                </div>
                <div className="admin-order-card__bottom">
                  <span className="order-id" title={order.id}>
                    {t.reference} {orderReference(order.id)}
                  </span>
                  {!nextStatuses[order.status]?.length ? (
                    <div className="admin-order-final-status">
                      <strong>{statusLabels[order.status]}</strong>
                      <small>
                        {ar
                          ? 'هذا الطلب مغلق، ولا يمكن تغيير حالته.'
                          : 'This order is closed. Its status cannot be changed.'}
                      </small>
                    </div>
                  ) : (
                    <label>
                      {t.status}
                      <select
                        disabled={savingId === order.id || !nextStatuses[order.status]?.length}
                        value={order.status}
                        onChange={(event) => changeStatus(order.id, event.target.value)}
                      >
                        {statuses
                          .filter(
                            (status) =>
                              status === order.status ||
                              nextStatuses[order.status]?.includes(status),
                          )
                          .map((status) => (
                            <option key={status} value={status}>
                              {statusLabels[status]}
                            </option>
                          ))}
                      </select>
                    </label>
                  )}
                </div>
                <details className="admin-order-details">
                  <summary>{ar ? 'تفاصيل الطلب والشحن' : 'Order and shipping details'}</summary>
                  <div className="admin-order-details__content">
                    <section>
                      <h3>{ar ? 'عناصر الطلب' : 'Order items'}</h3>
                      <ul>
                        {order.items.map((item, index) => (
                          <li key={`${item.productId}-${index}`}>
                            <div>
                              <span>{item.nameSnapshot}</span>
                              <small>
                                {ar ? 'الكمية' : 'Quantity'}: {item.quantity}
                              </small>
                            </div>
                            <bdi>{item.lineTotal.toLocaleString()} EGP</bdi>
                          </li>
                        ))}
                      </ul>
                    </section>
                    <section>
                      <h3>{ar ? 'بيانات الشحن' : 'Shipping details'}</h3>
                      <address>
                        {customer}
                        <br />
                        {order.shippingAddress.address}
                        <br />
                        {order.shippingAddress.city}
                        <br />
                        <bdi>{order.shippingAddress.phone}</bdi>
                      </address>
                      <time dateTime={order.createdAt}>
                        {new Date(order.createdAt).toLocaleDateString(ar ? 'ar-EG' : 'en-GB')}
                      </time>
                    </section>
                  </div>
                </details>
              </article>
            )
          })}
        </section>
      )}
    </main>
  )
}
