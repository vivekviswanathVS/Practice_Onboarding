import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button } from '@voicestack/component-library'
import { redirectToCognitoLogout } from '../../api/auth'
import { fetchPublicInvite, type PublicInviteData } from '../../api/publicInvite'
import { useAuth } from '../../contexts/AuthContext'
import { CognitoSignInButton } from '../molecules/CognitoSignInButton'
import { InviteSummaryCard } from '../organisms/InviteSummaryCard'

function emailsMatch(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase()
}

export function InviteLandingPage() {
  const { inviteToken = '' } = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { isAuthenticated, user } = useAuth()

  const [invite, setInvite] = useState<PublicInviteData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const authError = searchParams.get('auth_error')
  const signedInAsStaff =
    isAuthenticated &&
    user &&
    invite &&
    !emailsMatch(user.email, invite.pocEmail)

  useEffect(() => {
    if (!isAuthenticated || !user || !invite) {
      return
    }

    if (emailsMatch(user.email, invite.pocEmail)) {
      navigate('/practice-admin/dashboard', { replace: true })
    }
  }, [invite, isAuthenticated, navigate, user])

  useEffect(() => {
    if (!inviteToken) {
      setError('Invalid invite link.')
      setIsLoading(false)
      return
    }

    void fetchPublicInvite(inviteToken)
      .then((data) => {
        setInvite(data)
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Unable to load invite')
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [inviteToken])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-brand-600" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-lg space-y-6">
        {invite ? <InviteSummaryCard invite={invite} /> : null}

        {signedInAsStaff ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <p>
              You are signed in as <span className="font-medium">{user?.email}</span>. Sign out and
              sign in as <span className="font-medium">{invite?.pocEmail}</span> to access this
              practice.
            </p>
            <div className="mt-4">
              <Button
                color="brand"
                buttonType="secondary"
                size="sm"
                onClick={() => {
                  redirectToCognitoLogout()
                }}
              >
                Sign out
              </Button>
            </div>
            <p className="mt-3 text-xs text-amber-800">
              After signing out, reopen this invite link or test in an incognito window.
            </p>
          </div>
        ) : null}

        {authError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {authError}
          </div>
        ) : null}

        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>
        ) : null}

        {invite && !signedInAsStaff ? (
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">Access your practice portal</h2>
            <p className="mt-1 text-sm text-gray-600">
              Sign in with AWS Cognito using <span className="font-medium">{invite.pocEmail}</span>.
              You will receive a <span className="font-medium">one-time code by email</span> — not
              phone verification.
            </p>
            <div className="mt-6">
              <CognitoSignInButton
                inviteToken={inviteToken}
                returnTo={`${window.location.origin}/practice-admin/dashboard`}
                label="Sign in with Cognito"
              />
            </div>
          </div>
        ) : null}

        {!invite && error ? (
          <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-gray-600 shadow-sm">
            This invite link is invalid or has expired.
          </div>
        ) : null}
      </div>
    </div>
  )
}
