import { useQuery } from '@tanstack/react-query'
import { billService } from '../services/billService'
import type { BillSummary } from '../types/bill'

export default function useBillSummary() {
  return useQuery<BillSummary>({
    queryKey: ['billSummary'],
    queryFn: () => billService.getSummary(),
    staleTime: 1000 * 60 * 5,
  })
}
