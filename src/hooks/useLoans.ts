import { useCallback, useEffect, useRef, useState } from 'react'
import { loanService } from '../services/loanService'
import type { Loan } from '../types/loan'
import type { LoanSummary, LoanListResponse } from '../types/loan'

export function useLoans(page: number) {
  const [loans, setLoans] = useState<Loan[]>([])
  const [summary, setSummary] = useState<LoanSummary | null>(null)
  const [pagination, setPagination] = useState<LoanListResponse['pagination']>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  })
  const [loading, setLoading] = useState(true)
  const activeRef = useRef(true)

  const loadLoans = useCallback(async () => {
    setLoading(true)
    try {
      const [loanSummary, loanList] = await Promise.all([
        loanService.getLoanSummary(),
        loanService.getLoans(page),
      ])
      if (!activeRef.current) return
      setSummary(loanSummary)
      setLoans(loanList.loans)
      setPagination(loanList.pagination)
    } catch {
      if (!activeRef.current) return
      setLoans([])
    } finally {
      if (activeRef.current) setLoading(false)
    }
  }, [page])

  useEffect(() => {
    activeRef.current = true
    loadLoans()
    return () => {
      activeRef.current = false
    }
  }, [loadLoans])

  return {
    loans,
    summary,
    pagination,
    loading,
    reloadLoans: loadLoans,
  }
}
