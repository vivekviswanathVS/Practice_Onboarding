import { Navigate, useLocation } from 'react-router-dom'
import type { PortalRole } from '../../utils/portalRole'
import { dashboardPathForRole, resolvePortalRoleForPath } from '../../utils/portalRole'
import { ProtectedRoute } from './ProtectedRoute'
import { useAuth } from '../../contexts/AuthContext'

type RoleProtectedRouteProps = {
  allowedRole: PortalRole
  children: React.ReactNode
}

export function RoleProtectedRoute({ allowedRole, children }: RoleProtectedRouteProps) {
  const { user, isAuthenticated } = useAuth()
  const location = useLocation()

  return (
    <ProtectedRoute>
      {!isAuthenticated || !user ? (
        <div className="flex min-h-screen items-center justify-center bg-gray-50">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-brand-600" />
        </div>
      ) : (() => {
        const userRole = resolvePortalRoleForPath(location.pathname, user.roles)

        if (!userRole) {
          return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
              <div className="max-w-md rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm">
                <h1 className="text-lg font-semibold text-gray-900">No portal access</h1>
                <p className="mt-2 text-sm text-gray-600">
                  Ask an administrator to assign you super-admin, implementation-engineer, or
                  practice-admin access.
                </p>
              </div>
            </div>
          )
        }

        if (userRole !== allowedRole) {
          return <Navigate to={dashboardPathForRole(userRole)} replace state={{ from: location.pathname }} />
        }

        return children
      })()}
    </ProtectedRoute>
  )
}
