import { useQuery } from '@tanstack/react-query'
import { getAIInsights } from '../services/aiInsightsService'

export function useAIInsights() {
  return useQuery({
    queryKey: ['ai-insights'],
    queryFn: async () => {
      const response = await getAIInsights()
      return response
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  })
}
