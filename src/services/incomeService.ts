import type { Income } from '../types/income'
import { apiGet, apiPost, apiPut, apiDelete } from './api'

export interface IncomeResponse {
  incomes: Income[]
  stats: {
    totalIncome: number
    averageIncome: number
    highestIncome: number
    highestEntry: number
    incomeSourcesCount: number
  }
}

export const incomeService = {
  getAll(month?: string): Promise<IncomeResponse> {
    return apiGet<IncomeResponse>('/income', month ? { month } : undefined)
  },

  create(income: any): Promise<Income> {
    return apiPost<any>('/income', income).then((item) => ({ ...item, id: item._id || item.id }));
  },

  update(id: string, income: Partial<Income>): Promise<Income> {
    return apiPut<any>(`/income/${id}`, income).then((item) => ({ ...item, id: item._id || item.id }));
  },

  delete(id: string): Promise<void> {
    return apiDelete(`/income/${id}`);
  },
}
