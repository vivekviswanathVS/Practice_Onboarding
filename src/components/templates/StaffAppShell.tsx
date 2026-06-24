import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Button } from '@voicestack/component-library'
import { useAuth } from '../../contexts/AuthContext'
import type { PortalRole } from '../../utils/portalRole'
import { prefixForRole } from '../../utils/portalRole'
import { NewOnboardingModal } from '../organisms/NewOnboardingModal'
import { StaffSidebar } from '../organisms/StaffSidebar'
import { Topbar } from '../organisms/Topbar'

const breadcrumbMap: Record<string, string> = {
  dashboard: 'Dashboard',
  accounts: 'Accounts',
  pipeline: 'Pipeline',
}

type StaffAppShellProps = {
  role: PortalRole
  workspaceLabel: string
}

export function StaffAppShell({ role, workspaceLabel }: StaffAppShellProps) {
  const location = useLocation()
  const { user } = useAuth()
  const [isOnboardingModalOpen, setIsOnboardingModalOpen] = useState(false)

  const base = prefixForRole(role)
  const segment = location.pathname.replace(`${base}/`, '').split('/')[0] ?? 'dashboard'
  const pageLabel = breadcrumbMap[segment] ?? 'Dashboard'

  const userName = user?.username ?? user?.email ?? 'Staff'
  const userInitials = userName
    .split(' ')
    .map((part: string) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="flex min-h-screen bg-gray-50">
      <StaffSidebar role={role} />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Topbar
          breadcrumbs={[
            { label: workspaceLabel, to: `${base}/dashboard` },
            { label: pageLabel },
          ]}
          locationValue=""
          locations={[]}
          onLocationChange={() => {}}
          showLocationPicker={false}
          userName={userName}
          userInitials={userInitials}
          actions={
            <Button
              color="brand"
              buttonType="primary"
              size="sm"
              onClick={() => setIsOnboardingModalOpen(true)}
            >
              New onboarding
            </Button>
          }
        />

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>

      <NewOnboardingModal
        isOpen={isOnboardingModalOpen}
        onClose={() => setIsOnboardingModalOpen(false)}
      />
    </div>
  )
}
