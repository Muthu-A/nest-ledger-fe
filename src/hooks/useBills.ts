import { useQuery } from '@tanstack/react-query'
import { billService } from '../services/billService'
import type { Bill } from '../types/bill'

export function useBills() {
  return useQuery<Bill[]>({
    queryKey: ['bills'],
    queryFn: () => billService.getBills(),
    staleTime: 1000 * 60 * 5,
  })
}
