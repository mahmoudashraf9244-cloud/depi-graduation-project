import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchDashboardMetrics, type DashboardMetrics } from '../services/adminDashboardApi'

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null)
  const [error, setError] = useState('')
  useEffect(() => { fetchDashboardMetrics().then(setMetrics).catch((issue) => setError(issue instanceof Error ? issue.message : 'Unable to load dashboard')) }, [])
  if (error) return <main className="admin-page"><p className="eyebrow">Administration</p><h1>Dashboard</h1><p role="alert" className="admin-alert">{error}</p></main>
  if (!metrics) return <main className="admin-page"><p className="eyebrow">Administration</p><h1>Dashboard</h1><div className="loading-skeleton" role="status" aria-label="Loading dashboard"><span /><span /><span /><span /></div></main>
  const stats = [{ label: 'Active products', value: metrics.productCount, tone: 'teal' }, { label: 'Low stock', value: metrics.lowStockCount, tone: 'amber' }, { label: 'Total orders', value: metrics.orderCount, tone: 'blue' }, { label: 'Sales total', value: `${Number(metrics.salesTotal).toLocaleString()} EGP`, tone: 'violet' }]
  return <main className="admin-page"><div className="admin-heading"><div><p className="eyebrow">Administration</p><h1>Dashboard</h1><p>Live overview of Nova Space inventory and orders.</p></div><div className="admin-heading__actions"><Link className="button button--primary" to="/admin/products">Add product</Link><Link className="button" to="/admin/orders">View orders</Link></div></div><section className="dashboard-stats" aria-label="Dashboard metrics">{stats.map((stat) => <article className={`dashboard-stat dashboard-stat--${stat.tone}`} key={stat.label}><span>{stat.label}</span><strong>{stat.value}</strong><small>Updated from live data</small></article>)}</section><section className="dashboard-panel"><div className="section-heading"><div><p className="eyebrow">Activity</p><h2>Recent orders</h2></div><Link to="/admin/orders">View all →</Link></div>{!metrics.recentOrders.length ? <p>No orders yet.</p> : <div className="dashboard-orders">{metrics.recentOrders.map((order) => <article className="dashboard-order" key={order._id}><div><strong>Order #{order._id.slice(-8).toUpperCase()}</strong><span>{order.status}</span></div><b>{Number(order.total).toLocaleString()} EGP</b></article>)}</div>}</section></main>
}
