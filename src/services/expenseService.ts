import type { Expense } from '../types/expense'
import { apiDelete, apiGet, apiPost } from './api'

export type ExpenseCreatePayload = Omit<Expense, 'id'>

export const expenseService = {
  getAll(month?: string): Promise<Expense[]> {
    return apiGet<Expense[]>('/expenses', month ? { month } : undefined)
  },

  getExpenseDashboard(month?: string): Promise<Expense[]> {
    return apiGet<Expense[]>('/expenses/dashboard', month ? { month } : undefined)
  },

  create(expense: ExpenseCreatePayload): Promise<Expense> {
    return apiPost<Expense>('/expenses', expense)
  },

  delete(id: string): Promise<void> {
    return apiDelete(`/expenses/${id}`)
  },
}
