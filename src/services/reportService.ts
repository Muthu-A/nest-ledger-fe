import type {
  CategoryBreakdownResponse,
  PivotResponse,
  Report,
  ReportSummaryResponse,
  ReportTrendsResponse,
  TopTransactionsResponse,
} from '../types/report'
import { apiGet } from './api'
import { getDefaultReportRange } from '../utils/reportingPeriod'

export const reportService = {
  getAll(): Promise<Report[]> {
    const { startDate, endDate } = getDefaultReportRange()
    return apiGet<ReportSummaryResponse>('/reports/summary', {
      startDate,
      endDate,
      groupBy: 'month',
    }).then((response) =>
      response.breakdown.map((item) => ({
        month: item.date,
        income: item.income,
        expense: item.expense,
        savings: item.savings,
      }))
    )
  },

  getSummary(startDate: string, endDate: string, groupBy?: 'day' | 'month' | 'category') {
    return apiGet<ReportSummaryResponse>('/reports/summary', {
      startDate,
      endDate,
      groupBy,
    })
  },

  getTrends(startDate: string, endDate: string, interval?: 'day' | 'month') {
    return apiGet<ReportTrendsResponse>('/reports/trends', {
      startDate,
      endDate,
      interval,
    })
  },

  getCategoryBreakdown(
    startDate: string,
    endDate: string,
    type?: 'expense' | 'income' | 'both',
    page?: number,
    limit?: number,
  ) {
    return apiGet<CategoryBreakdownResponse>('/reports/category-breakdown', {
      startDate,
      endDate,
      type,
      page,
      limit,
    })
  },

  getTopTransactions(
    startDate: string,
    endDate: string,
    type?: 'expense' | 'income' | 'both',
    page?: number,
    limit?: number,
  ) {
    return apiGet<TopTransactionsResponse>('/reports/top-transactions', {
      startDate,
      endDate,
      type,
      page,
      limit,
    })
  },

  getPivot(startDate: string, endDate: string, columns?: string) {
    return apiGet<PivotResponse>('/reports/pivot', {
      startDate,
      endDate,
      columns,
    })
  },
}
