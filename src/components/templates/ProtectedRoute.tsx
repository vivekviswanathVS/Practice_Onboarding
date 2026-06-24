import { useEffect } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { Button } from '@voicestack/component-library'
import { useAuth } from '../../contexts/AuthContext'
import { redirectToCognitoLogin } from '../../api/auth'
import { portalRoleFromPath } from '../../utils/portalRole'

type ProtectedRouteProps = {
  children: React.ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const authError = searchParams.get('auth_error')

  const loginReturnTo = (() => {
    const pathRole = portalRoleFromPath(location.pathname)
    if (pathRole === 'practice-admin') {
      return `${window.location.origin}/practice-admin/dashboard`
    }

    return `${window.location.origin}/home`
  })()

  useEffect(() => {
    if (authError) {
      return
    }

    if (!isLoading && !isAuthenticated) {
      redirectToCognitoLogin({
        returnTo: loginReturnTo,
      })
    }
  }, [authError, isAuthenticated, isLoading, loginReturnTo])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-brand-600" />
      </div>
    )
  }

  if (authError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h1 className="text-lg font-semibold text-gray-900">Sign-in failed</h1>
          <p className="text-sm text-red-700">{authError}</p>
          <p className="text-sm text-gray-600">
            Try signing in again. If you use super-admin credentials, ensure your account is provisioned
            in CSM and assigned the correct Cognito group.
          </p>
          <Button
            color="brand"
            buttonType="primary"
            size="md"
            onClick={() => {
              setSearchParams({})
              redirectToCognitoLogin({
                returnTo: loginReturnTo,
              })
            }}
          >
            Try again
          </Button>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-brand-600" />
      </div>
    )
  }

  return children
}
