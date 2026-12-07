import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchDashboardMetrics, type DashboardMetrics } from '../services/adminDashboardApi'
import { usePreferences } from '../contexts/PreferencesContext'

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null)
  const [error, setError] = useState('')
  const { language } = usePreferences()
  const ar = language === 'ar'
  const t = {
    administration: ar ? 'الإدارة' : 'Administration',
    dashboard: ar ? 'لوحة التحكم' : 'Dashboard',
    loadError: ar ? 'تعذر تحميل لوحة التحكم' : 'Unable to load dashboard',
    loading: ar ? 'جاري تحميل لوحة التحكم' : 'Loading dashboard',
    overview: ar
      ? 'نظرة مباشرة على المخزون والطلبات'
      : 'Live overview of Nova Space inventory and orders.',
    add: ar ? 'إضافة منتج' : 'Add product',
    orders: ar ? 'عرض الطلبات' : 'View orders',
    active: ar ? 'المنتجات النشطة' : 'Active products',
    low: ar ? 'مخزون منخفض' : 'Low stock',
    totalOrders: ar ? 'إجمالي الطلبات' : 'Total orders',
    sales: ar ? 'إجمالي المبيعات' : 'Sales total',
    live: ar ? 'محدث من البيانات الفعلية' : 'Updated from live data',
    activity: ar ? 'النشاط' : 'Activity',
    recent: ar ? 'أحدث الطلبات' : 'Recent orders',
    viewAll: ar ? 'عرض الكل' : 'View all',
    noOrders: ar ? 'لا توجد طلبات حتى الآن.' : 'No orders yet.',
    order: ar ? 'طلب' : 'Order',
    status: ar ? 'الحالة' : 'Status',
    statusBreakdown: ar ? 'توزيع الحالات' : 'Status breakdown',
  }
  useEffect(() => {
    fetchDashboardMetrics()
      .then(setMetrics)
      .catch((issue) =>
        setError(issue instanceof Error ? issue.message : 'Unable to load dashboard'),
      )
  }, [])
  if (error)
    return (
      <main className="admin-page">
        <p className="eyebrow">{t.administration}</p>
        <h1>{t.dashboard}</h1>
        <p role="alert" className="admin-alert">
          {error || t.loadError}
        </p>
      </main>
    )
  if (!metrics)
    return (
      <main className="admin-page">
        <p className="eyebrow">{t.administration}</p>
        <h1>{t.dashboard}</h1>
        <div className="loading-skeleton" role="status" aria-label={t.loading}>
          <span />
          <span />
          <span />
          <span />
        </div>
      </main>
    )

  const stats = [
    { label: t.active, value: metrics.productCount, tone: 'teal' },
    { label: t.low, value: metrics.lowStockCount, tone: 'amber' },
    { label: t.totalOrders, value: metrics.orderCount, tone: 'blue' },
    { label: t.sales, value: `${Number(metrics.salesTotal).toLocaleString()} EGP`, tone: 'violet' },
  ]
  const statusTotal = metrics.statusBreakdown.reduce((sum, row) => sum + row.count, 0)

  return (
    <main className="admin-page">
      <div className="admin-heading">
        <div>
          <p className="eyebrow">{t.administration}</p>
          <h1>{t.dashboard}</h1>
          <p>{t.overview}</p>
        </div>
        <div className="admin-heading__actions">
          <Link className="button button--primary" to="/admin/products">
            {t.add}
          </Link>
          <Link className="button" to="/admin/orders">
            {t.orders}
          </Link>
        </div>
      </div>

      <section className="dashboard-stats" aria-label="Dashboard metrics">
        {stats.map((stat) => (
          <article className={`dashboard-stat dashboard-stat--${stat.tone}`} key={stat.label}>
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
            <small>{t.live}</small>
          </article>
        ))}
      </section>

      <div className="dashboard-columns">
        <section className="dashboard-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{t.activity}</p>
              <h2>{t.recent}</h2>
            </div>
            <Link to="/admin/orders">{t.viewAll}</Link>
          </div>
          {!metrics.recentOrders.length ? (
            <p>{t.noOrders}</p>
          ) : (
            <div className="dashboard-orders">
              {metrics.recentOrders.map((order) => (
                <article className="dashboard-order" key={order._id}>
                  <div>
                    <strong>
                      {t.order} #{order._id.slice(-8).toUpperCase()}
                    </strong>
                    <span>{order.status}</span>
                  </div>
                  <b>{Number(order.total).toLocaleString()} EGP</b>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-panel dashboard-panel--narrow">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{t.orders}</p>
              <h2>{t.statusBreakdown}</h2>
            </div>
          </div>
          {!statusTotal ? (
            <p>{t.noOrders}</p>
          ) : (
            <div className="dashboard-status-list">
              {metrics.statusBreakdown.map((row) => {
                const percent = Math.round((row.count / statusTotal) * 100)
                return (
                  <div className="dashboard-status-row" key={row._id}>
                    <div className="dashboard-status-row__label">
                      <span>{row._id}</span>
                      <span>{row.count}</span>
                    </div>
                    <div className="dashboard-status-row__bar">
                      <span style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
