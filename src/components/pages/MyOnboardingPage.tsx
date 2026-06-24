import { Button } from '@voicestack/component-library'
import { PageHeader } from '../molecules/PageHeader'
import { MyOnboardingOverview } from '../organisms/MyOnboardingOverview'
import { useMyOnboarding } from '../../hooks/useMyOnboarding'
import { useLocationContext } from '../../contexts/LocationContext'

function OnboardingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-64 rounded bg-gray-200" />
      <div className="h-4 w-96 rounded bg-gray-200" />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-64 rounded-lg bg-gray-200" />
        <div className="h-64 rounded-lg bg-gray-200" />
        <div className="h-48 rounded-lg bg-gray-200" />
        <div className="h-48 rounded-lg bg-gray-200" />
      </div>
    </div>
  )
}

export function MyOnboardingPage() {
  const { selectedLocationId, isLoading: locationsLoading, error: locationsError } =
    useLocationContext()
  const { data, isLoading, error, refetch } = useMyOnboarding()

  if (locationsLoading || (selectedLocationId != null && isLoading && !data)) {
    return <OnboardingSkeleton />
  }

  if (locationsError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
        <p>{locationsError}</p>
      </div>
    )
  }

  if (selectedLocationId == null) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6 text-gray-600">
        Select a location to view onboarding progress.
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-4">
        <PageHeader title="My onboarding" subtitle="Your onboarding journey and progress" />
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
          <p>{error}</p>
          <Button
            color="brand"
            buttonType="secondary"
            size="md"
            className="mt-3"
            onClick={() => void refetch()}
          >
            Retry
          </Button>
        </div>
      </div>
    )
  }

  if (!data) {
    return <OnboardingSkeleton />
  }

  return (
    <div>
      <PageHeader title={data.pageTitle} subtitle={data.pageSubtitle} />
      <MyOnboardingOverview overview={data.overview} portingTimeline={data.portingTimeline} />
    </div>
  )
}
