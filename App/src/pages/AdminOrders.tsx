import { useEffect, useState } from 'react'
import { fetchAdminOrders, updateAdminOrderStatus } from '../services/adminOrderApi'
import type { Order } from '../types/order'
import { orderReference } from '../utils/display'

const statuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState('')
  useEffect(() => { fetchAdminOrders().then(setOrders).catch((error) => setMessage(error.message)).finally(() => setLoading(false)) }, [])
  async function changeStatus(id: string, status: string) {
    setSavingId(id)
    try { const updated = await updateAdminOrderStatus(id, status); setOrders((current) => current.map((order) => order.id === id ? { ...order, status: updated.status } : order)); setMessage('Order status updated') }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to update order') }
    finally { setSavingId('') }
  }
  return <main className="admin-page"><p className="eyebrow">Administration</p><h1>Order management</h1><p>Review customer orders and update fulfillment status.</p>{message && <p role="status" className="admin-alert">{message}</p>}{loading && <div className="loading-skeleton" role="status" aria-label="Loading orders"><span /><span /><span /></div>}{!loading && !orders.length && <p role="status">No orders have been placed yet.</p>}{!loading && orders.length > 0 && <section className="admin-orders-list">{orders.map((order) => { const firstItem = order.items?.[0]; const customer = order.shippingAddress?.fullName || 'Guest customer'; return <article className="admin-order-card" key={order.id}><div className="admin-order-card__top"><div><span className="admin-card-label">Customer order</span><h2>{firstItem?.productName || 'Order items'}</h2><p>{firstItem && order.items.length > 1 ? `+ ${order.items.length - 1} more item(s)` : 'Single item order'} · {customer}</p></div><strong>{Number(order.totalAmount ?? 0).toLocaleString()} EGP</strong></div><div className="admin-order-card__bottom"><span className="order-id" title={order.id}>Reference {orderReference(order.id)}</span><label>Status<select disabled={savingId === order.id} value={order.status} onChange={(event) => changeStatus(order.id, event.target.value)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label></div></article>})}</section>}</main>
}
