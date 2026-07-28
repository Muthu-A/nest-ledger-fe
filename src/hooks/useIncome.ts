import { useCallback, useEffect, useState } from 'react'
import { incomeService } from '../services/incomeService'
import { useMonth } from '../context/MonthContext'
import type { Income } from '../types/income'

export function useIncome(): {
  backendIncome: Income[]
  loading: boolean
  reloadIncome: () => Promise<void>
} {
  const [backendIncome, setIncomes] = useState<Income[]>([])
  const [loading, setLoading] = useState(true)
  const { month } = useMonth()

  const loadIncome = useCallback(async () => {
    setLoading(true)
    try {
      const data:any = await incomeService.getAll(month)
      setIncomes(data)
    } catch {
      setIncomes([])
    } finally {
      setLoading(false)
    }
  }, [month])

  useEffect(() => {
    loadIncome()
  }, [loadIncome])

  return { backendIncome, loading, reloadIncome: loadIncome }
}