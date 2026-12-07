export type DashboardMetrics = {
  productCount: number
  lowStockCount: number
  orderCount: number
  salesTotal: number
  statusBreakdown: { _id: string; count: number }[]
  recentOrders: { _id: string; total: number; status: string; createdAt: string }[]
}
const API = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api'
export async function fetchDashboardMetrics() {
  const response = await fetch(`${API}/admin/dashboard`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('nova_space_token') ?? ''}` },
  })
  const payload = await response.json()
  if (!response.ok) throw new Error(payload.message ?? 'Unable to load dashboard')
  return payload.data as DashboardMetrics
}
