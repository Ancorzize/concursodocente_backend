import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react'
import { isAuthError, useAuth, type UserRole } from '../index'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface FormFieldErrors {
  email?: string
  password?: string
}

export const getRoleRedirectPath = (roles: UserRole[]): string => {
  if (roles.some((role) => role.code === 'ADMIN')) {
    return '/admin'
  }

  if (roles.some((role) => role.code === 'STUDENT')) {
    return '/estudiante'
  }

  return '/estudiante'
}

export function LoginPage() {
  const navigate = useNavigate()
  const {
    user,
    roles,
    isAuthenticated,
    isCheckingSession,
    error: authError,
    login,
    clearError,
  } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FormFieldErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)

  if (isCheckingSession) {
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

  if (isAuthenticated && user) {
    return <Navigate to={getRoleRedirectPath(roles)} replace />
  }

  const validateFields = (): FormFieldErrors => {
    const errors: FormFieldErrors = {}
    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      errors.email = 'Ingresa tu correo electrónico.'
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Ingresa un correo electrónico con formato válido.'
    }

    if (!password) {
      errors.password = 'Ingresa tu contraseña.'
    }

    return errors
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    setSubmitError(null)
    clearError()

    const validationErrors = validateFields()
    setFieldErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setIsSubmitting(true)

    try {
      const authenticatedUser = await login({
        email: email.trim(),
        password,
      })

      navigate(getRoleRedirectPath(authenticatedUser.roles), { replace: true })
    } catch (err: unknown) {
      if (isAuthError(err)) {
        const backendFieldErrors: FormFieldErrors = {}

        if (err.fieldErrors?.email?.[0]) {
          backendFieldErrors.email = err.fieldErrors.email[0]
        }

        if (err.fieldErrors?.password?.[0]) {
          backendFieldErrors.password = err.fieldErrors.password[0]
        }

        if (Object.keys(backendFieldErrors).length > 0) {
          setFieldErrors(backendFieldErrors)
        }

        setSubmitError(err.message)
      } else {
        setSubmitError('No fue posible iniciar sesión. Intenta nuevamente.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const displayedError =
    submitError ??
    (authError && authError.kind !== 'unauthenticated' ? authError.message : null)

  return (
    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-12">
      <aside className="hidden flex-col justify-between bg-slate-900 px-12 py-12 text-slate-100 lg:col-span-5 lg:flex xl:px-16">
        <div>
          <div className="inline-flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400 ring-1 ring-sky-400/30">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-widest text-sky-400 uppercase">
                Concurso Docente
              </p>
              <p className="text-xs text-slate-400">
                Plataforma de Preparación Académica
              </p>
            </div>
          </div>

          <div className="mt-14 space-y-4">
            <h1 className="text-3xl font-semibold tracking-tight text-white">
              Preparación integral para Docente de Aula
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              Entorno estructurado para aspirantes al Concurso Docente
              colombiano en el área de Tecnología e Informática.
            </p>
          </div>

          <ul className="mt-10 space-y-5 border-t border-slate-800 pt-8">
            <li className="flex items-start gap-3.5">
              <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
              <div>
                <p className="text-sm font-medium text-white">
                  Contenidos por competencias
                </p>
                <p className="text-xs leading-relaxed text-slate-400">
                  Estudia temarios organizados por estructura académica y
                  competencias evaluadas.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3.5">
              <ClipboardCheck className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
              <div>
                <p className="text-sm font-medium text-white">
                  Práctica y simulacros
                </p>
                <p className="text-xs leading-relaxed text-slate-400">
                  Entrena con el banco de preguntas y presenta simulacros con
                  evaluación objetiva.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3.5">
              <BarChart3 className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
              <div>
                <p className="text-sm font-medium text-white">
                  Seguimiento individual
                </p>
                <p className="text-xs leading-relaxed text-slate-400">
                  Consulta tus resultados históricos y tu evolución por tema y
                  competencia.
                </p>
              </div>
            </li>
          </ul>
        </div>

        <p className="text-xs text-slate-500">
          CONCURSO-DOCENTE · Acceso exclusivo para cuentas registradas.
        </p>
      </aside>

      <main className="flex flex-col items-center justify-center px-4 py-10 sm:px-6 lg:col-span-7 lg:px-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-sky-400">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-widest text-slate-900 uppercase">
                Concurso Docente
              </p>
              <p className="text-xs text-slate-500">
                Tecnología e Informática
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                Iniciar sesión
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Ingresa tu correo electrónico y contraseña para acceder a la
                plataforma.
              </p>
            </div>

            {displayedError && (
              <div
                className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
                role="alert"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{displayedError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Correo electrónico
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    disabled={isSubmitting}
                    onChange={(event) => {
                      setEmail(event.target.value)
                      if (fieldErrors.email) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          email: undefined,
                        }))
                      }
                      if (submitError) {
                        setSubmitError(null)
                      }
                    }}
                    placeholder="nombre@ejemplo.com"
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={
                      fieldErrors.email ? 'email-error' : undefined
                    }
                    className={`block w-full rounded-lg border bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 ${
                      fieldErrors.email
                        ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                        : 'border-slate-300 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/15'
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p id="email-error" className="mt-1.5 text-xs text-red-600">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Contraseña
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    disabled={isSubmitting}
                    onChange={(event) => {
                      setPassword(event.target.value)
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          password: undefined,
                        }))
                      }
                      if (submitError) {
                        setSubmitError(null)
                      }
                    }}
                    placeholder="Ingresa tu contraseña"
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={
                      fieldErrors.password ? 'password-error' : undefined
                    }
                    className={`block w-full rounded-lg border bg-white py-2.5 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 ${
                      fieldErrors.password
                        ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                        : 'border-slate-300 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/15'
                    }`}
                  />
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? 'Ocultar contraseña'
                        : 'Mostrar contraseña'
                    }
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-0.5 text-slate-400 transition hover:text-slate-600 focus:outline-none focus:ring-2 focus:ring-slate-900/20 disabled:cursor-not-allowed"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p
                    id="password-error"
                    className="mt-1.5 text-xs text-red-600"
                  >
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Iniciando sesión...</span>
                  </>
                ) : (
                  <span>Iniciar sesión</span>
                )}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}

export default LoginPage
