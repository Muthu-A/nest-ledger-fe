import { apiGet, apiPost, apiPatch, apiDelete } from './api'
import type {
  Loan,
  LoanSummary,
  LoanListResponse,
  LoanCreatePayload,
  LoanRepaymentPayload,
} from '../types/loan'

export const loanService = {
  async getLoanSummary(): Promise<LoanSummary> {
    return apiGet<LoanSummary>('/loans/summary')
  },

  async getLoans(page = 1): Promise<LoanListResponse> {
    return apiGet<LoanListResponse>('/loans', { page })
  },

  async createLoan(payload: LoanCreatePayload): Promise<Loan> {
    return apiPost<Loan>('/loans', payload)
  },

  async createLoanRepayment(id: string, payload: LoanRepaymentPayload): Promise<any> {
    return apiPost(`/loans/${id}/repayments`, payload)
  },

  async closeLoan(id: string): Promise<any> {
    return apiPatch(`/loans/${id}/close`, {})
  },

  async getLoanRepayments(id: string, page = 1): Promise<any> {
    return apiGet(`/loans/${id}/repayments`, { page })
  },

  async deleteLoan(id: string): Promise<any> {
    return apiDelete(`/loans/${id}`)
  },
}
