import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import api from '@/services/api'
import { formatPrice, formatDate, orderStatusLabel, orderStatusColor } from '@/utils/formatters'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'
import './Admin.css'

const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']

async function getAdminOrders() {
  const res = await api.get('/orders')
  return res.data
}

export default function AdminOrders() {
  const qc = useQueryClient()
  const [filter, setFilter] = useState('')

  const { data: orders, isLoading } = useQuery({
    queryKey: ['admin', 'orders'],
    queryFn: getAdminOrders,
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, status }) => api.put(`/orders/${id}/status`, { status }),
    onSuccess: () => {
      qc.invalidateQueries(['admin', 'orders'])
      toast.success('Estado actualizado')
    },
  })

  const filtered = filter ? orders?.filter((o) => o.status === filter) : orders

  return (
    <>
      <Helmet><title>Pedidos — Admin MYXTO</title></Helmet>

      <div className="admin-page">
        <div className="admin-page__header">
          <h1 className="admin-page__title">Pedidos</h1>
        </div>

        <div className="admin-filters">
          <button
            className={`admin-filter-btn ${!filter ? 'active' : ''}`}
            onClick={() => setFilter('')}
          >
            Todos ({orders?.length || 0})
          </button>
          {STATUSES.map((s) => (
            <button
              key={s}
              className={`admin-filter-btn ${filter === s ? 'active' : ''}`}
              onClick={() => setFilter(filter === s ? '' : s)}
            >
              {orderStatusLabel(s)}
            </button>
          ))}
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Estado</th>
                <th>Total</th>
                <th>Fecha</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={5}>Cargando...</td></tr>
              ) : filtered?.map((order) => (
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
                  <td>
                    <select
                      value={order.status}
                      onChange={(e) => updateMutation.mutate({ id: order.id, status: e.target.value })}
                      className="admin-select"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{orderStatusLabel(s)}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
