import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { TrendingUp, ShoppingBag, Users, Package, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import api from '@/services/api'
import { formatPrice, formatDate, orderStatusLabel, orderStatusColor } from '@/utils/formatters'
import './Admin.css'

async function getDashboard() {
  const res = await api.get('/admin/dashboard')
  return res.data
}

function StatCard({ title, value, sub, icon, trend }) {
  const positive = trend >= 0
  return (
    <div className="stat-card">
      <div className="stat-card__header">
        <span className="stat-card__title">{title}</span>
        <span className="stat-card__icon">{icon}</span>
      </div>
      <div className="stat-card__value">{value}</div>
      {trend !== undefined && (
        <div className={`stat-card__trend ${positive ? 'positive' : 'negative'}`}>
          {positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {Math.abs(trend)}% vs mes anterior
        </div>
      )}
      {sub && <p className="stat-card__sub">{sub}</p>}
    </div>
  )
}

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: getDashboard,
    refetchInterval: 30000,
  })

  if (isLoading) {
    return (
      <div className="admin-page">
        <div className="admin-stats-grid">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 120, borderRadius: 12 }} />
          ))}
        </div>
      </div>
    )
  }

  const { revenue, orders, users, products, recent_orders } = data || {}

  return (
    <>
      <Helmet><title>Dashboard — Admin MYXTO</title></Helmet>

      <div className="admin-page">
        <div className="admin-page__header">
          <h1 className="admin-page__title">Dashboard</h1>
          <p className="admin-page__sub">Resumen de tu tienda</p>
        </div>

        <div className="admin-stats-grid">
          <StatCard
            title="Ingresos este mes"
            value={formatPrice(revenue?.this_month || 0)}
            icon={<TrendingUp size={20} />}
            trend={revenue?.growth}
          />
          <StatCard
            title="Pedidos totales"
            value={orders?.total || 0}
            sub={`${orders?.pending || 0} pendientes`}
            icon={<ShoppingBag size={20} />}
          />
          <StatCard
            title="Usuarios registrados"
            value={users?.total || 0}
            icon={<Users size={20} />}
          />
          <StatCard
            title="Productos activos"
            value={products?.total || 0}
            icon={<Package size={20} />}
          />
        </div>

        <div className="admin-recent">
          <h2 className="admin-section-title">Pedidos recientes</h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Pedido</th>
                  <th>Estado</th>
                  <th>Total</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {recent_orders?.map((order) => (
                  <tr key={order.id}>
                    <td className="admin-table__mono">#{order.order_number}</td>
                    <td>
                      <span
                        className="admin-status-badge"
                        style={{ '--status-color': orderStatusColor(order.status) }}
                      >
                        {orderStatusLabel(order.status)}
                      </span>
                    </td>
                    <td>{formatPrice(order.total)}</td>
                    <td className="admin-table__muted">{formatDate(order.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}
