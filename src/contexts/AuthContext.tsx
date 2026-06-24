import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { fetchAuthMe, logout as logoutRequest, redirectToCognitoLogout } from '../api/auth'
import { ApiError } from '../api/client'
import type { AuthMeData } from '../types/api/auth'

type AuthContextValue = {
  user: AuthMeData | null
  adminPracticeIds: number[]
  isLoading: boolean
  isAuthenticated: boolean
  error: string | null
  refetch: () => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthMeData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const data = await fetchAuthMe()
      setUser(data)
    } catch (err) {
      setUser(null)
      if (err instanceof ApiError && err.status === 401) {
        setError(null)
      } else {
        setError(err instanceof Error ? err.message : 'Failed to load session')
      }
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const logout = useCallback(async () => {
    try {
      await logoutRequest()
    } finally {
      setUser(null)
      redirectToCognitoLogout()
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      adminPracticeIds: user?.adminPracticeIds ?? [],
      isLoading,
      isAuthenticated: user != null,
      error,
      refetch: load,
      logout,
    }),
    [user, isLoading, error, load, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
