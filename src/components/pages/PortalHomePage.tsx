import { useEffect } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { Button } from '@voicestack/component-library'
import { useAuth } from '../../contexts/AuthContext'
import { dashboardPathForRole, resolvePortalRole } from '../../utils/portalRole'
import { redirectToCognitoLogin } from '../../api/auth'

export function PortalHomePage() {
  const { user, isLoading, isAuthenticated, error } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const authError = searchParams.get('auth_error')

  useEffect(() => {
    if (authError) {
      return
    }

    if (!isLoading && !isAuthenticated && !error) {
      redirectToCognitoLogin({
        returnTo: `${window.location.origin}/home`,
      })
    }
  }, [authError, error, isAuthenticated, isLoading])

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
            Your Cognito email must exist in CSM with a super-admin, implementation, or
            practice-admin role. Ask an administrator to provision your account, then try again.
          </p>
          <Button
            color="brand"
            buttonType="primary"
            size="md"
            onClick={() => {
              setSearchParams({})
              redirectToCognitoLogin({
                returnTo: `${window.location.origin}/home`,
              })
            }}
          >
            Try again
          </Button>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h1 className="text-lg font-semibold text-gray-900">Could not load session</h1>
          <p className="mt-2 text-sm text-red-700">{error}</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-brand-600" />
      </div>
    )
  }

  const role = resolvePortalRole(user.roles)

  if (!role) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm">
          <h1 className="text-lg font-semibold text-gray-900">No portal access</h1>
          <p className="mt-2 text-sm text-gray-600">
            Your account is signed in but has no onboarding portal role (super-admin, implementation
            engineer, or practice-admin).
          </p>
        </div>
      </div>
    )
  }

  return <Navigate to={dashboardPathForRole(role)} replace />
}
