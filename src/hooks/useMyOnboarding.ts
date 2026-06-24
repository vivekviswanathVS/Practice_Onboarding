import { useCallback, useEffect, useState } from 'react'
import { fetchMyOnboarding } from '../api/practiceAdmin'
import {
  buildPageSubtitle,
  mapOverview,
  mapPortingTimeline,
} from '../api/mappers/myOnboardingMapper'
import type { MyOnboardingApiData } from '../types/api/practiceAdmin'
import type { MyOnboardingPageData } from '../types/myOnboarding'
import { useLocationContext } from '../contexts/LocationContext'

type UseMyOnboardingResult = {
  data: MyOnboardingPageData | null
  isLoading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export function useMyOnboarding(): UseMyOnboardingResult {
  const { selectedLocationId, locations } = useLocationContext()
  const [apiData, setApiData] = useState<MyOnboardingApiData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (selectedLocationId == null) {
      setApiData(null)
      setError(null)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const result = await fetchMyOnboarding(selectedLocationId)
      setApiData(result)
    } catch (err) {
      setApiData(null)
      setError(err instanceof Error ? err.message : 'Failed to load onboarding data')
    } finally {
      setIsLoading(false)
    }
  }, [selectedLocationId])

  useEffect(() => {
    void load()
  }, [load])

  const location = locations.find((item) => item.id === selectedLocationId)

  const data: MyOnboardingPageData | null = apiData
    ? {
        pageTitle: 'My Onboarding',
        pageSubtitle: buildPageSubtitle(location),
        overview: mapOverview(apiData.overview),
        portingTimeline: mapPortingTimeline(apiData.portingTimeline),
      }
    : null

  return { data, isLoading, error, refetch: load }
}
