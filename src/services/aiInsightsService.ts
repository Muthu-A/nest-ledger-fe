import { apiGet } from './api'
import type { AIInsightsResponse } from '../types/aiInsight'

export async function getAIInsights(): Promise<AIInsightsResponse> {
  try {
    const response = await apiGet<AIInsightsResponse>('/financial-insights')
    return response
  } catch (error) {
    console.error('Failed to fetch AI insights:', error)
    throw error
  }
}
