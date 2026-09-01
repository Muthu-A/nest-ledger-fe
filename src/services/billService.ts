import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from './api'
import type { Bill, BillSummary, Reminder } from '../types/bill'

export const billService = {
  getBills(): Promise<Bill[]> {
    return apiGet<Bill[]>('/bills')
  },

  getBill(id: string): Promise<Bill> {
    return apiGet<Bill>(`/bills/${id}`)
  },

  createBill(bill: Partial<Bill>): Promise<Bill> {
    return apiPost<Bill>('/bills', bill)
  },

  updateBill(id: string, bill: Partial<Bill>): Promise<Bill> {
    return apiPatch<Bill>(`/bills/${id}`, bill)
  },

  deleteBill(id: string): Promise<void> {
    return apiDelete<void>(`/bills/${id}`)
  },

  markBillPaid(id: string, payload: { paidDate?: string } = {}): Promise<Bill> {
    return apiPatch<Bill>(`/bills/${id}/mark-paid`, payload)
  },

  skipBill(id: string): Promise<Bill> {
    return apiPut<Bill>(`/bills/${id}/skip`, {})
  },

  duplicateBill(id: string): Promise<Bill> {
    return apiPost<Bill>(`/bills/${id}/duplicate`, {})
  },

  getReminders(): Promise<Reminder[]> {
    return apiGet<Reminder[]>('/reminders')
  },

  getReminder(id: string): Promise<Reminder> {
    return apiGet<Reminder>(`/reminders/${id}`)
  },

  createReminder(reminder: Partial<Reminder>): Promise<Reminder> {
    return apiPost<Reminder>('/reminders', reminder)
  },

  updateReminder(id: string, reminder: Partial<Reminder>): Promise<Reminder> {
    return apiPut<Reminder>(`/reminders/${id}`, reminder)
  },

  deleteReminder(id: string): Promise<void> {
    return apiDelete<void>(`/reminders/${id}`)
  },

  // Dashboard response contains multiple fields including calendarEvents and recentPaidBills.
  // Keep the return type flexible to match backend payload shape.
  getDashboard(): Promise<any> {
    return apiGet('/bills/dashboard')
  },


  getSummary(): Promise<BillSummary> {
    return apiGet<BillSummary>('/bills/summary')
  },

  getCalendarEvents(): Promise<BillSummary['calendarEvents']> {
    return apiGet<BillSummary['calendarEvents']>('/bills/calendar')
  },
}
