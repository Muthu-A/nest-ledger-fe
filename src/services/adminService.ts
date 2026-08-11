import { apiGet, apiPatch } from './api'

export type BugReport = {
  id?: string
  _id?: string
  title: string
  description?: string
  reporter?: string | { name?: string; email?: string }
  userName?: string
  userEmail?: string
  status?: string
  priority?: string
  createdAt?: string
  type?: string
}

export type BugReportsResponse = {
  reports: BugReport[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export async function getBugReports(page = 1): Promise<BugReportsResponse> {
  const params: Record<string, string | number> = { page }
  return apiGet<BugReportsResponse>('/bug-reports', params)
}

export type User = {
  id?: string
  _id?: string
  name?: string
  email?: string
  role?: string
  status?: string
  createdAt?: string
}

export type UsersResponse = {
  users: User[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export async function getUsers(page = 1): Promise<UsersResponse> {
  const params: Record<string, string | number> = { page }
  return apiGet<UsersResponse>('/users', params)
}

export async function closeBug(id: string): Promise<BugReport> {
  return apiPatch(`/bug-reports/${id}`, { status: 'closed' })
}
