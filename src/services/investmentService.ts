import { apiDelete, apiGet, apiPost, apiPut } from './api'
import type {
  Investment,
  InvestmentAllocationPoint,
  InvestmentDashboardSummary,
  InvestmentReminder,
  InvestmentTrendPoint,
  FundingPreviewRequest,
  FundingPreviewResponse,
} from '../types/investment'

export const investmentService = {
  getInvestments(params?: Record<string, string | number | boolean | undefined>) {
    return apiGet<Investment[]>('/investments', params)
  },

  getInvestment(id: string) {
    return apiGet<Investment>(`/investments/${id}`)
  },

  getInvestmentHistory(id: string) {
    return apiGet<Investment>(`/investments/history/${id}`)
  },

  createInvestment(investment: Partial<Investment>) {
    return apiPost<Investment>('/investments', investment)
  },

  previewFunding(request: FundingPreviewRequest) {
    return apiPost<FundingPreviewResponse>('/investments/funding/preview', request)
  },

  updateInvestment(id: string, investment: Partial<Investment>) {
    return apiPut<Investment>(`/investments/${id}`, investment)
  },

  deleteInvestment(id: string) {
    return apiDelete<void>(`/investments/${id}`)
  },

  duplicateInvestment(id: string) {
    return apiPost<Investment>(`/investments/${id}/duplicate`, {})
  },

  activateCategory(category: string) {
    return apiPost<Investment>(`/investments/categories/activate`, { category })
  },

  deactivateCategory(category: string) {
    return apiPost<Investment>(`/investments/categories/deactivate`, { category })
  },

  getDashboardSummary() {
    return apiGet<InvestmentDashboardSummary>('/investments/dashboard')
  },

  getAllocation() {
    return apiGet<InvestmentAllocationPoint[]>('/investments/allocation')
  },

  getMonthlyTrend(months = 12) {
    return apiGet<InvestmentTrendPoint[]>('/investments/monthly-trend', { months })
  },

  getRecentInvestments(limit = 10) {
    return apiGet<Investment[]>(`/investments/recent`, { limit })
  },

  getUpcomingReminders() {
    return apiGet<InvestmentReminder[]>('/investments/reminders')
  },

  getStatistics() {
    return apiGet<Record<string, unknown>>('/investments/statistics')
  },

  // Post Office rates
  getPostOfficeRates() {
    return apiGet<any>('/investments/post-office/rates')
  },

  // Create a contribution for an investment
  createContribution(id: string, contribution: { amountInvested: number; currentValue: number; purchaseDate?: string; notes?: string }) {
    return apiPost(`/investments/${id}/contributions`, contribution)
  },
}
