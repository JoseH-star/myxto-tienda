import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

export default function AdminRoute({ children }) {
  const user = useAuthStore((s) => s.user)
  const accessToken = useAuthStore((s) => s.accessToken)

  if (!accessToken) return <Navigate to="/cuenta/login" replace />
  if (!['admin', 'superadmin'].includes(user?.role)) return <Navigate to="/" replace />
  return children
}
