import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { authService } from '../services/authService'
import type {
  AuthContextValue,
  AuthenticatedUser,
  AuthError,
  AuthStatus,
  LoginCredentials,
} from '../types/auth.types'
import { parseAuthError } from '../utils/authError'

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null)
  const [status, setStatus] = useState<AuthStatus>('checking')
  const [error, setError] = useState<AuthError | null>(null)

  const hasInitializedRef = useRef(false)
  const inFlightSessionCheckRef = useRef<Promise<AuthenticatedUser | null> | null>(
    null,
  )

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const refreshSession = useCallback(async (): Promise<AuthenticatedUser | null> => {
    if (inFlightSessionCheckRef.current) {
      return inFlightSessionCheckRef.current
    }

    const requestPromise = (async (): Promise<AuthenticatedUser | null> => {
      setStatus('checking')

      try {
        const authenticatedUser = await authService.getAuthenticatedUser()
        setUser(authenticatedUser)
        setStatus('authenticated')
        setError(null)
        return authenticatedUser
      } catch (err: unknown) {
        const authError = parseAuthError(err)

        if (authError.kind === 'unauthenticated') {
          setUser(null)
          setStatus('unauthenticated')
          setError(null)
          return null
        }

        if (authError.kind === 'inactive') {
          setUser(null)
          setStatus('unauthenticated')
          setError(authError)
          return null
        }

        setStatus('error')
        setError(authError)
        return null
      } finally {
        inFlightSessionCheckRef.current = null
      }
    })()

    inFlightSessionCheckRef.current = requestPromise

    return requestPromise
  }, [])

  useEffect(() => {
    if (hasInitializedRef.current) {
      return
    }

    hasInitializedRef.current = true
    void refreshSession()
  }, [refreshSession])

  const login = useCallback(
    async ({ email, password }: LoginCredentials): Promise<AuthenticatedUser> => {
      setError(null)

      try {
        const authenticatedUser = await authService.login(email, password)
        setUser(authenticatedUser)
        setStatus('authenticated')
        setError(null)
        return authenticatedUser
      } catch (err: unknown) {
        const authError = parseAuthError(err)

        if (authError.kind === 'inactive' || authError.kind === 'unauthenticated') {
          setUser(null)
          setStatus('unauthenticated')
        }

        setError(authError)
        throw authError
      }
    },
    [],
  )

  const logout = useCallback(async (): Promise<void> => {
    setError(null)

    try {
      await authService.logout()
      setUser(null)
      setStatus('unauthenticated')
      setError(null)
    } catch (err: unknown) {
      const authError = parseAuthError(err)

      if (authError.kind === 'unauthenticated') {
        setUser(null)
        setStatus('unauthenticated')
        setError(null)
        return
      }

      if (authError.kind === 'inactive') {
        setUser(null)
        setStatus('unauthenticated')
        setError(authError)
        return
      }

      setError(authError)
      throw authError
    }
  }, [])

  const roles = useMemo(() => user?.roles ?? [], [user])

  const hasRole = useCallback(
    (roleCode: string): boolean =>
      roles.some((role) => role.code === roleCode),
    [roles],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      roles,
      isAuthenticated: status === 'authenticated' && user !== null,
      isCheckingSession: status === 'checking',
      status,
      error,
      login,
      logout,
      refreshSession,
      hasRole,
      clearError,
    }),
    [
      user,
      roles,
      status,
      error,
      login,
      logout,
      refreshSession,
      hasRole,
      clearError,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
