import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { fetchPracticeAdminLocations, setSessionLocations } from '../api/practiceAdmin'
import type { PracticeAdminLocation } from '../types/api/practiceAdmin'

type LocationContextValue = {
  locations: PracticeAdminLocation[]
  practiceName?: string
  locationType?: string
  selectedLocationId: number | null
  setSelectedLocationId: (id: number) => void
  isLoading: boolean
  error: string | null
  refetch: () => Promise<void>
}

const LocationContext = createContext<LocationContextValue | null>(null)

export function LocationProvider({ children }: { children: ReactNode }) {
  const [locations, setLocations] = useState<PracticeAdminLocation[]>([])
  const [practiceName, setPracticeName] = useState<string>()
  const [locationType, setLocationType] = useState<string>()
  const [selectedLocationId, setSelectedLocationIdState] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadLocations = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await fetchPracticeAdminLocations()
      setLocations(result.locations)
      setPracticeName(result.practiceName)
      setLocationType(result.locationType)

      const isSingle =
        result.locationType === 'single' || result.locations.length === 1
      const initialId = isSingle && result.locations[0] ? result.locations[0].id : null

      if (initialId != null) {
        setSelectedLocationIdState(initialId)
        await setSessionLocations([initialId])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load locations')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadLocations()
  }, [loadLocations])

  const setSelectedLocationId = useCallback((id: number) => {
    setSelectedLocationIdState(id)
    void setSessionLocations([id]).catch(() => {
      // Session persistence is best-effort; selection still updates locally.
    })
  }, [])

  const value = useMemo(
    () => ({
      locations,
      practiceName,
      locationType,
      selectedLocationId,
      setSelectedLocationId,
      isLoading,
      error,
      refetch: loadLocations,
    }),
    [
      locations,
      practiceName,
      locationType,
      selectedLocationId,
      setSelectedLocationId,
      isLoading,
      error,
      loadLocations,
    ],
  )

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>
}

export function useLocationContext(): LocationContextValue {
  const ctx = useContext(LocationContext)
  if (!ctx) {
    throw new Error('useLocationContext must be used within LocationProvider')
  }
  return ctx
}
