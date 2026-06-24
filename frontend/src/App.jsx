import { Routes, Route } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import Home from '@/pages/Home'
import Shop from '@/pages/Shop'
import ProductDetail from '@/pages/Product'
import Cart from '@/pages/Cart'
import Checkout from '@/pages/Checkout'
import Account from '@/pages/Account'
import Login from '@/pages/Account/Login'
import Register from '@/pages/Account/Register'
import Contact from '@/pages/Contact'
import AdminLayout from '@/pages/Admin/Layout'
import AdminDashboard from '@/pages/Admin/Dashboard'
import AdminProducts from '@/pages/Admin/Products'
import AdminOrders from '@/pages/Admin/Orders'
import NotFound from '@/pages/NotFound'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import AdminRoute from '@/components/auth/AdminRoute'
import { useThemeStore } from '@/store/themeStore'
import { useEffect } from 'react'

export default function App() {
  const theme = useThemeStore((s) => s.theme)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="tienda" element={<Shop />} />
        <Route path="tienda/:slug" element={<ProductDetail />} />
        <Route path="carrito" element={<Cart />} />
        <Route path="contacto" element={<Contact />} />

        <Route path="cuenta/login" element={<Login />} />
        <Route path="cuenta/registro" element={<Register />} />
        <Route path="cuenta" element={<ProtectedRoute><Account /></ProtectedRoute>} />
        <Route path="checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
      </Route>

      <Route path="admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="productos" element={<AdminProducts />} />
        <Route path="pedidos" element={<AdminOrders />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
