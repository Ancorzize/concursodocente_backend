import type { PaginationMeta } from '../modules/academic/types/academic.types'

/**
 * Normaliza respuestas de listados paginados de Laravel.
 * Soporta de manera transparente:
 * 1. Formato estándar del backend: { status: 'success', data: [...], meta: { current_page, ... } }
 * 2. Resource Collections de Laravel: { data: [...], links: {...}, meta: { current_page, ... } }
 * 3. LengthAwarePaginator directo de Laravel: { current_page, data: [...], total, per_page, last_page }
 * 4. Arrays planos: [...] o { data: [...] } sin metadatos de paginación
 */
export function normalizePaginatedResponse<T>(resData: any): {
  items: T[]
  meta?: PaginationMeta
} {
  if (!resData) {
    return { items: [], meta: undefined }
  }

  // 1. Array plano directo
  if (Array.isArray(resData)) {
    return {
      items: resData,
      meta: {
        current_page: 1,
        last_page: 1,
        per_page: resData.length,
        total: resData.length,
      },
    }
  }

  // 2. Extraer colección de items
  let items: T[] = []
  if (Array.isArray(resData.data)) {
    items = resData.data
  } else if (Array.isArray(resData.items)) {
    items = resData.items
  }

  // 3. Extraer o componer meta de paginación
  let meta: PaginationMeta | undefined = undefined
  if (resData.meta && typeof resData.meta === 'object') {
    meta = {
      current_page: Number(resData.meta.current_page) || 1,
      last_page: Number(resData.meta.last_page) || 1,
      per_page: Number(resData.meta.per_page) || (items.length || 15),
      total: Number(resData.meta.total) ?? items.length,
    }
  } else if (resData.current_page !== undefined) {
    meta = {
      current_page: Number(resData.current_page) || 1,
      last_page: Number(resData.last_page) || 1,
      per_page: Number(resData.per_page) || (items.length || 15),
      total: Number(resData.total) ?? items.length,
    }
  }

  return { items, meta }
}

/**
 * Normaliza respuestas de item individual ({ status: 'success', data: item }, { data: item } o item plano).
 */
export function normalizeItemResponse<T>(resData: any): T {
  if (resData && typeof resData === 'object' && 'data' in resData && !Array.isArray(resData)) {
    return resData.data as T
  }
  return resData as T
}
