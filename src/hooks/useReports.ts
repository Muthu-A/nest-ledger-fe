import { useEffect, useState } from 'react'
import { reportService } from '../services/reportService'
import { useMonth } from '../context/MonthContext'
import type { Report } from '../types/report'

function getMonthRange(month?: string) {
  const current = month ? new Date(`${month}-01`) : new Date()
  const endDate = new Date(current.getFullYear(), current.getMonth() + 1, 0)
  const startDate = new Date(current.getFullYear(), current.getMonth() - 5, 1)

  return {
    startDate: startDate.toISOString().slice(0, 10),
    endDate: endDate.toISOString().slice(0, 10),
  }
}

export function useReports(selectedMonth?: string): Report[] {
  const { month } = useMonth()
  const effectiveMonth = selectedMonth ?? month
  const [reports, setReports] = useState<Report[]>([])

  useEffect(() => {
    let active = true

    async function loadReports() {
      try {
        const { startDate, endDate } = getMonthRange(effectiveMonth)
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
