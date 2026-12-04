export interface UserRole {
  id: number
  name: string
  code: string
}

export interface AuthenticatedUser {
  id: number
  name: string
  email: string
  is_active: boolean
  roles: UserRole[]
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthUserResponse {
  status: 'success'
  message: string
  data: AuthenticatedUser
}

export interface LogoutResponse {
  status: 'success'
  message: string
}

export interface AuthApiErrorPayload {
  status?: 'error'
  message?: string
  errors?: Record<string, string[]>
}

export type AuthErrorKind =
  | 'unauthenticated'
  | 'inactive'
  | 'validation'
  | 'network'
  | 'unknown'

export interface AuthError {
  kind: AuthErrorKind
  status: number | null
  message: string
  fieldErrors?: Record<string, string[]>
}

export type AuthStatus =
  | 'checking'
  | 'authenticated'
  | 'unauthenticated'
  | 'error'

export interface AuthContextValue {
  user: AuthenticatedUser | null
  roles: UserRole[]
  isAuthenticated: boolean
  isCheckingSession: boolean
  status: AuthStatus
  error: AuthError | null
  login: (credentials: LoginCredentials) => Promise<AuthenticatedUser>
  logout: () => Promise<void>
  refreshSession: () => Promise<AuthenticatedUser | null>
  hasRole: (roleCode: string) => boolean
  clearError: () => void
}
