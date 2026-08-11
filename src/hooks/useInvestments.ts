import { useQuery } from '@tanstack/react-query'
import { investmentService } from '../services/investmentService'
import type {
  Investment,
  InvestmentAllocationPoint,
  InvestmentDashboardSummary,
  InvestmentReminder,
  InvestmentTrendPoint,
} from '../types/investment'

export function useInvestments(params?: Record<string, string | number | boolean | undefined>) {
  return useQuery<Investment[]>({
    queryKey: ['investments', params],
    queryFn: () => investmentService.getInvestments(params),
    staleTime: 1000 * 60 * 2,
  })
}

export function useInvestmentById(id?: string) {
  return useQuery<Investment>({
    enabled: Boolean(id),
    queryKey: ['investment', id],
    queryFn: () => investmentService.getInvestment(id ?? ''),
    staleTime: 1000 * 60 * 2,
  })
}

export function useInvestmentHistory(id?: string) {
  return useQuery<Investment>({
    enabled: Boolean(id),
    queryKey: ['investment-history', id],
    queryFn: () => investmentService.getInvestmentHistory(id ?? ''),
    staleTime: 1000 * 60 * 2,
  })
}

export function useInvestmentDashboard() {
  return useQuery<InvestmentDashboardSummary>({
    queryKey: ['investments-dashboard'],
    queryFn: () => investmentService.getDashboardSummary(),
    staleTime: 1000 * 60 * 5,
  })
}

export function useInvestmentAllocation() {
  return useQuery<InvestmentAllocationPoint[]>({
    queryKey: ['investments-allocation'],
    queryFn: () => investmentService.getAllocation(),
    staleTime: 1000 * 60 * 5,
  })
}

export function useInvestmentTrend(months = 12) {
  return useQuery<InvestmentTrendPoint[]>({
    queryKey: ['investments-trend', months],
    queryFn: () => investmentService.getMonthlyTrend(months),
    staleTime: 1000 * 60 * 5,
  })
}

export function useUpcomingInvestmentReminders() {
  return useQuery<InvestmentReminder[]>({
    queryKey: ['investments-reminders'],
    queryFn: () => investmentService.getUpcomingReminders(),
    staleTime: 1000 * 60 * 5,
  })
}
