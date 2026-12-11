import { toast } from '../lib/toast'

const API_BASE = 'http://localhost:5001/api'

type QueryParams = Record<string, string | number | boolean | undefined>

function buildQueryString(params: QueryParams | undefined): string {
  if (!params) return ''
  return Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&')
}

function buildUrl(path: string, params?: QueryParams) {
  const qs = buildQueryString(params)
  // allow callers to pass a full path starting with /; prepend base
  return `${API_BASE}${path}${qs ? `?${qs}` : ''}`
}

const inFlight = new Map<string, Promise<any>>()

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('nl_token') : null

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(url, {
    ...options,
    headers,
  })

  const text = await response.text().catch(() => '')
  let payload: any = null

  try {
    payload = text ? JSON.parse(text) : null
  } catch (error) {
    payload = null
  }

  if (!response.ok) {
    const urlLower = url.toLowerCase()
    const isFundingPreview = urlLower.includes('/investments/funding/preview')
    if (isFundingPreview && payload && typeof payload === 'object') {
      return payload as T
    }

    const message = payload?.message || text || response.statusText
    const error = new Error(message) as Error & {
      status: number
      code?: string
      payload?: unknown
    }
    error.status = response.status
    error.code = payload?.code
    error.payload = payload
    toast.error('Request failed', message)
    throw error
  }

  const methodLabel = (options.method || 'GET').toUpperCase()
  const methodMessage: Record<string, string> = {
    POST: 'Added successfully',
    PUT: 'Updated successfully',
    PATCH: 'Updated successfully',
    DELETE: 'Deleted successfully',
  }

  if (payload && typeof payload === 'object' && 'success' in payload && 'data' in payload) {
    const urlLower = url.toLowerCase()
    const isFundingPreview = urlLower.includes('/investments/funding/preview')
    if (isFundingPreview) {
      return payload as T
    }

    const data = payload.data as T
    if (methodLabel !== 'GET' && methodMessage[methodLabel]) {
      toast.success(methodMessage[methodLabel])
    }
    return data
  }

  if (methodLabel !== 'GET' && methodMessage[methodLabel]) {
    toast.success(methodMessage[methodLabel])
  }

  return payload ?? ({} as T)
}

export function apiGet<T>(path: string, params?: QueryParams): Promise<T> {
  const url = buildUrl(path, params)
  if (inFlight.has(url)) return inFlight.get(url) as Promise<T>

  const p = request<T>(url, { method: 'GET' })
    .finally(() => inFlight.delete(url))

  inFlight.set(url, p)
  return p
}

export function apiPost<T>(path: string, body: unknown, options?: RequestInit): Promise<T> {
  const url = buildUrl(path)
  return request<T>(url, { ...options, method: 'POST', body: JSON.stringify(body) })
}

export function apiPut<T>(path: string, body: unknown, options?: RequestInit): Promise<T> {
  const url = buildUrl(path)
  return request<T>(url, { ...options, method: 'PUT', body: JSON.stringify(body) })
}

export function apiPatch<T>(path: string, body: unknown, options?: RequestInit): Promise<T> {
  const url = buildUrl(path)
  return request<T>(url, { ...options, method: 'PATCH', body: JSON.stringify(body) })
}

export function apiDelete<T = void>(path: string): Promise<T> {
  const url = buildUrl(path)
  return request<T>(url, { method: 'DELETE' })
}
