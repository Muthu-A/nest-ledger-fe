import { useQuery } from '@tanstack/react-query'
import { billService } from '../services/billService'
import type { Reminder } from '../types/bill'

export default function useBillReminders() {
  return useQuery<Reminder[]>({
    queryKey: ['billReminders'],
    queryFn: () => billService.getReminders(),
    staleTime: 1000 * 60 * 5,
  })
}
