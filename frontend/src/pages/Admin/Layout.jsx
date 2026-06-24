import { Outlet, NavLink, Link } from 'react-router-dom'
import { LayoutDashboard, Package, ShoppingBag, Users, LogOut, ChevronRight } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import './Admin.css'

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={18} />, end: true },
  { to: '/admin/productos', label: 'Productos', icon: <Package size={18} /> },
  { to: '/admin/pedidos', label: 'Pedidos', icon: <ShoppingBag size={18} /> },
]

export default function AdminLayout() {
  const { user, logout } = useAuthStore()

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-sidebar__logo">MYXTO</Link>
        <span className="admin-sidebar__label">Panel Admin</span>

        <nav className="admin-nav">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `admin-nav__item ${isActive ? 'active' : ''}`
              }
            >
              {item.icon}
              <span>{item.label}</span>
              <ChevronRight size={14} className="admin-nav__arrow" />
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar__footer">
          <div className="admin-sidebar__user">
            <div className="admin-sidebar__avatar">
              {user?.first_name?.[0]}{user?.last_name?.[0]}
            </div>
            <div>
              <strong>{user?.first_name}</strong>
              <span>{user?.role}</span>
            </div>
          </div>
          <button onClick={logout} className="admin-sidebar__logout" aria-label="Cerrar sesión">
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  )
}
