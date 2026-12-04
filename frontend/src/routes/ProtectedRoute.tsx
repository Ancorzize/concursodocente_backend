import type { ReactNode } from 'react'
import { Navigate, Outlet, useNavigate } from 'react-router-dom'
import { AlertCircle, Loader2, RefreshCw, ShieldAlert } from 'lucide-react'
import { useAuth, type UserRole } from '../modules/authentication'
import { getRoleRedirectPath } from '../modules/authentication/pages/LoginPage'

export type EffectiveRoleCode = 'ADMIN' | 'STUDENT' | null

export const getEffectiveRoleCode = (roles: UserRole[]): EffectiveRoleCode => {
  if (roles.some((role) => role.code === 'ADMIN')) {
    return 'ADMIN'
  }

  if (roles.some((role) => role.code === 'STUDENT')) {
    return 'STUDENT'
  }

  return null
}

export function SessionLoadingView() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div
        className="flex flex-col items-center gap-3 text-slate-600"
        role="status"
        aria-live="polite"
      >
        <Loader2 className="h-7 w-7 animate-spin text-slate-800" />
        <p className="text-sm font-medium">Verificando sesión...</p>
      </div>
    </main>
  )
}

interface SessionErrorViewProps {
  message: string
  onRetry: () => void
}

export function SessionErrorView({ message, onRetry }: SessionErrorViewProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm"
        role="alert"
      >
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertCircle className="h-5 w-5" />
        </div>
        <h1 className="mt-4 text-lg font-semibold text-slate-900">
          No fue posible verificar tu sesión
        </h1>
        <p className="mt-2 text-sm text-slate-600">{message}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Reintentar</span>
        </button>
      </div>
    </main>
  )
}

export function UnauthorizedRoleView() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch {
      // El estado de error queda disponible en useAuth().
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm"
        role="alert"
      >
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <h1 className="mt-4 text-lg font-semibold text-slate-900">
          Acceso no autorizado
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Tu cuenta no tiene asignado un rol reconocido para acceder a la
          plataforma. Contacta al administrador o cierra sesión.
        </p>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="mt-5 inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
        >
          Cerrar sesión
        </button>
      </div>
    </main>
  )
}

interface ProtectedRouteProps {
  allowedRoles?: string[]
  children?: ReactNode
}

export function ProtectedRoute({
  allowedRoles,
  children,
}: ProtectedRouteProps) {
  const {
    isAuthenticated,
    isCheckingSession,
    status,
    error,
    roles,
    refreshSession,
  } = useAuth()

  if (isCheckingSession) {
    return <SessionLoadingView />
  }

  if (status === 'error') {
    return (
      <SessionErrorView
        message={
          error?.message ??
          'Ocurrió un problema de conexión al comprobar tu sesión. Intenta nuevamente.'
        }
        onRetry={() => {
          void refreshSession()
        }}
      />
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  const effectiveRole = getEffectiveRoleCode(roles)

  if (effectiveRole === null) {
    return <UnauthorizedRoleView />
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(effectiveRole)) {
    return <Navigate to={getRoleRedirectPath(roles)} replace />
  }

  return children ? <>{children}</> : <Outlet />
}

export default ProtectedRoute
