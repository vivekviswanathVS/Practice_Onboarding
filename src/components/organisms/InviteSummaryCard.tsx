import type { PublicInviteData } from '../../api/publicInvite'

type InviteSummaryCardProps = {
  invite: PublicInviteData
}

export function InviteSummaryCard({ invite }: InviteSummaryCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-medium uppercase tracking-wide text-brand-600">Practice onboarding</p>
      <h1 className="mt-2 text-2xl font-semibold text-gray-900">{invite.practiceName}</h1>
      <p className="mt-1 text-gray-600">{invite.locationName}</p>
      <dl className="mt-6 space-y-3 text-sm">
        <div>
          <dt className="text-gray-500">Point of contact</dt>
          <dd className="font-medium text-gray-900">{invite.pocEmail}</dd>
        </div>
        {invite.expiresAt ? (
          <div>
            <dt className="text-gray-500">Invite expires</dt>
            <dd className="font-medium text-gray-900">
              {new Date(invite.expiresAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </dd>
          </div>
        ) : null}
      </dl>
    </div>
  )
}
