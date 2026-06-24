import { Outlet, useLocation } from 'react-router-dom'
import { mapLocationOption } from '../../api/mappers/myOnboardingMapper'
import { LocationProvider, useLocationContext } from '../../contexts/LocationContext'
import { Sidebar } from '../organisms/Sidebar'
import { Topbar } from '../organisms/Topbar'

const breadcrumbMap: Record<string, string> = {
  dashboard: 'Dashboard',
  'my-onboarding': 'My onboarding',
  'practice-details': 'Practice Details',
  documents: 'Documents',
  'contact-team': 'Contact Team',
}

function AppShellContent() {
  const location = useLocation()
  const {
    locations,
    selectedLocationId,
    setSelectedLocationId,
    locationType,
    isLoading,
  } = useLocationContext()

  const segment = location.pathname.split('/').filter(Boolean).pop() ?? 'dashboard'
  const pageLabel = breadcrumbMap[segment] ?? 'Onboarding'

  const showLocationPicker =
    !isLoading && locations.length > 1 && locationType !== 'single'

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Topbar
          breadcrumbs={[
            { label: 'Onboarding', to: '/practice-admin/dashboard' },
            { label: pageLabel },
          ]}
          locationValue={selectedLocationId != null ? String(selectedLocationId) : ''}
          locations={locations.map(mapLocationOption)}
          onLocationChange={(value) => setSelectedLocationId(Number(value))}
          showLocationPicker={showLocationPicker}
        />

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export function AppShell() {
  return (
    <LocationProvider>
      <AppShellContent />
    </LocationProvider>
  )
}
