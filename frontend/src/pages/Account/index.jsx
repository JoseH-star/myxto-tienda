import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useQuery } from '@tanstack/react-query'
import { User, Package, MapPin, LogOut } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { orderService } from '@/services/orders'
import { formatPrice, formatDate, orderStatusLabel, orderStatusColor } from '@/utils/formatters'
import Button from '@/components/ui/Button'
import './Account.css'

const TABS = [
  { id: 'orders', label: 'Mis pedidos', icon: <Package size={16} /> },
  { id: 'profile', label: 'Mi perfil', icon: <User size={16} /> },
  { id: 'addresses', label: 'Direcciones', icon: <MapPin size={16} /> },
]

export default function Account() {
  const [activeTab, setActiveTab] = useState('orders')
  const { user, logout } = useAuthStore()

  const { data: orders, isLoading: ordersLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: orderService.getAll,
    enabled: activeTab === 'orders',
  })

  return (
    <>
      <Helmet><title>Mi cuenta — MYXTO</title></Helmet>

      <div className="account container">
        <div className="account__header">
          <div className="account__user">
            <div className="account__avatar">
              {user?.first_name?.[0]}{user?.last_name?.[0]}
            </div>
            <div>
              <h1 className="account__name">{user?.first_name} {user?.last_name}</h1>
              <p className="account__email">{user?.email}</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" icon={<LogOut size={16} />} onClick={logout}>
            Cerrar sesión
          </Button>
        </div>

        <div className="account__body">
          <nav className="account__nav">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                className={`account__nav-item ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="account__content">
            {activeTab === 'orders' && (
              <div className="account__orders">
                <h2 className="account__section-title">Historial de pedidos</h2>
                {ordersLoading ? (
                  <p className="account__loading">Cargando pedidos...</p>
                ) : orders?.length === 0 ? (
                  <p className="account__empty">Aún no has realizado ningún pedido.</p>
                ) : (
                  <div className="orders-list">
                    {orders?.map((order) => (
                      <div key={order.id} className="order-card">
                        <div className="order-card__top">
                          <div>
                            <span className="order-card__number">#{order.order_number}</span>
                            <span className="order-card__date">{formatDate(order.created_at)}</span>
                          </div>
                          <span
                            className="order-card__status"
                            style={{ '--status-color': orderStatusColor(order.status) }}
                          >
                            {orderStatusLabel(order.status)}
                          </span>
                        </div>
                        <div className="order-card__bottom">
                          <span className="order-card__total">{formatPrice(order.total)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'profile' && (
              <div>
                <h2 className="account__section-title">Mi perfil</h2>
                <div className="profile-info">
                  <div className="profile-field">
                    <label>Nombre completo</label>
                    <span>{user?.first_name} {user?.last_name}</span>
                  </div>
                  <div className="profile-field">
                    <label>Email</label>
                    <span>{user?.email}</span>
                  </div>
                  <div className="profile-field">
                    <label>Teléfono</label>
                    <span>{user?.phone || '—'}</span>
                  </div>
                  <div className="profile-field">
                    <label>Miembro desde</label>
                    <span>{formatDate(user?.created_at)}</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'addresses' && (
              <div>
                <h2 className="account__section-title">Direcciones guardadas</h2>
                <p className="account__empty">No tienes direcciones guardadas aún.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
