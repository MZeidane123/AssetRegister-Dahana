import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'

/**
 * Guard route yang hanya boleh diakses oleh role "Admin IT".
 * Jika bukan Admin IT, akan diarahkan ke halaman dashboard.
 */
export default function AdminRoute() {
  const user = useAuthStore((state) => state.user)

  const isAdmin = user?.roles?.some((r) => r.name === 'Admin IT') ?? false

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
