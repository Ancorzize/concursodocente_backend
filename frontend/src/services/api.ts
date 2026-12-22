import axios from 'axios'

const apiBaseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api')
  ?.trim()
  .replace(/\/+$/, '')

const getBackendOrigin = (url?: string): string => {
  if (!url) {
    return ''
  }

  if (url.startsWith('/')) {
    return typeof window !== 'undefined' ? window.location.origin : ''
  }

  try {
    return new URL(url).origin
  } catch {
    return url.replace(/\/api$/i, '')
  }
}

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

// Normalizador automático: si una ruta incluye el prefijo redundante '/api/',
// se remueve para respetar la convención baseURL (ej. http://localhost:8000/api)
// y evitar rutas duplicadas como /api/api/v1/*.
apiClient.interceptors.request.use((config) => {
  if (config.url && config.url.startsWith('/api/')) {
    config.url = config.url.replace(/^\/api/, '')
  }
  return config
})

export const getCsrfCookie = () =>
  apiClient.get<void>('/sanctum/csrf-cookie', {
    baseURL: getBackendOrigin(apiBaseUrl),
  })

export default apiClient
