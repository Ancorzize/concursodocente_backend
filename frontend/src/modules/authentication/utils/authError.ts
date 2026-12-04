import axios from 'axios'
import type { AuthApiErrorPayload, AuthError } from '../types/auth.types'

export const isAuthError = (error: unknown): error is AuthError => {
  if (typeof error !== 'object' || error === null) {
    return false
  }

  return 'kind' in error && 'status' in error && 'message' in error
}

export const parseAuthError = (error: unknown): AuthError => {
  if (isAuthError(error)) {
    return error
  }

  if (axios.isAxiosError<AuthApiErrorPayload>(error)) {
    if (!error.response) {
      return {
        kind: 'network',
        status: null,
        message:
          'No fue posible conectar con el servidor. Verifica tu conexión e intenta nuevamente.',
      }
    }

    const { status, data } = error.response
    const backendMessage =
      typeof data?.message === 'string' && data.message.trim() !== ''
        ? data.message
        : undefined

    if (status === 401) {
      return {
        kind: 'unauthenticated',
        status: 401,
        message:
          backendMessage ?? 'No existe una sesión autenticada activa.',
      }
    }

    if (status === 403) {
      return {
        kind: 'inactive',
        status: 403,
        message:
          backendMessage ?? 'La cuenta de usuario se encuentra inactiva.',
      }
    }

    if (status === 422) {
      return {
        kind: 'validation',
        status: 422,
        message: backendMessage ?? 'Los datos ingresados no son válidos.',
        fieldErrors: data?.errors,
      }
    }

    return {
      kind: 'unknown',
      status,
      message:
        backendMessage ?? 'Ocurrió un error inesperado al comunicarse con el servidor.',
    }
  }

  return {
    kind: 'unknown',
    status: null,
    message: 'Ocurrió un error inesperado durante la autenticación.',
  }
}
