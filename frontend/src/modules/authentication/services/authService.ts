import apiClient, { getCsrfCookie } from '../../../services/api'
import type {
  AuthenticatedUser,
  AuthUserResponse,
  LogoutResponse,
} from '../types/auth.types'
import { parseAuthError } from '../utils/authError'

export const login = async (
  email: string,
  password: string,
): Promise<AuthenticatedUser> => {
  try {
    await getCsrfCookie()

    const { data } = await apiClient.post<AuthUserResponse>('/auth/login', {
      email,
      password,
    })

    return data.data
  } catch (error: unknown) {
    throw parseAuthError(error)
  }
}

export const getAuthenticatedUser = async (): Promise<AuthenticatedUser> => {
  try {
    const { data } = await apiClient.get<AuthUserResponse>('/auth/me')

    return data.data
  } catch (error: unknown) {
    throw parseAuthError(error)
  }
}

export const logout = async (): Promise<LogoutResponse> => {
  try {
    const { data } = await apiClient.post<LogoutResponse>('/auth/logout')

    return data
  } catch (error: unknown) {
    throw parseAuthError(error)
  }
}

export const authService = {
  login,
  getAuthenticatedUser,
  logout,
}
