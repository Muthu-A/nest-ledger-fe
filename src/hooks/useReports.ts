import { useEffect, useState } from 'react'
import { reportService } from '../services/reportService'
import { useMonth } from '../context/MonthContext'
import type { Report } from '../types/report'
import { getMonthlyReportRange } from '../utils/reportingPeriod'

export function useReports(selectedMonth?: string): Report[] {
  const { month } = useMonth()
  const effectiveMonth = selectedMonth ?? month
  const [reports, setReports] = useState<Report[]>([])

  useEffect(() => {
    let active = true

    async function loadReports() {
      try {
        const { startDate, endDate } = getMonthlyReportRange(effectiveMonth)
        const data = await reportService.getSummary(startDate, endDate, 'month')

        if (active) {
          setReports(
            data.breakdown.map((item) => ({
              month: item.date,
              income: item.income,
              expense: item.expense,
              savings: item.savings,
            })),
          )
        }
      } catch {
        if (active) {
          setReports([])
        }
      }
    }

    loadReports()

    return () => {
      active = false
    }
  }, [effectiveMonth])

  return reports
}
