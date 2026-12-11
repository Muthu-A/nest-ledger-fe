import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from '../lib/toast'
import { apiGet, apiPatch, apiPost } from '../services/api'
import type { RDPaymentIntent, RDPaymentPreviewResponse, RDPaymentRecord, RDSummary } from '../types/rd'

export function generateRDPaymentIdempotencyKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return `rd-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function buildRDPaymentRequestHeaders(idempotencyKey: string) {
  return {
    'Idempotency-Key': idempotencyKey,
  }
}

export function buildRDAutoPayPayload(enabled: boolean) {
  return { enabled }
}

function getRdQueryKey(prefix: string, investmentId?: string) {
  return investmentId ? [prefix, investmentId] : [prefix]
}

export function useRDSummary(investmentId?: string) {
  return useQuery<RDSummary | null>({
    enabled: Boolean(investmentId),
    queryKey: getRdQueryKey('rd-summary', investmentId),
    queryFn: async () => {
      if (!investmentId) return null
      const response = await apiGet<{ success?: boolean; summary?: RDSummary; data?: RDSummary }>(`/api/investments/${investmentId}/rd/summary`)
      if (response && typeof response === 'object' && 'summary' in response && response.summary) {
        return response.summary
      }
      if (response && typeof response === 'object' && 'data' in response && response.data) {
        return response.data as RDSummary
      }
      return response as RDSummary
    },
    staleTime: 1000 * 60 * 2,
  })
}

export function useRDPayments(investmentId?: string) {
  return useQuery<RDPaymentRecord[]>({
    enabled: Boolean(investmentId),
    queryKey: getRdQueryKey('rd-payments', investmentId),
    queryFn: async () => {
      if (!investmentId) return []
      const response = await apiGet<{ success?: boolean; payments?: RDPaymentRecord[]; data?: RDPaymentRecord[] }>(`/api/investments/${investmentId}/rd/payments`)
      if (response && typeof response === 'object' && 'payments' in response && Array.isArray(response.payments)) {
        return response.payments
      }
      if (response && typeof response === 'object' && 'data' in response && Array.isArray(response.data)) {
        return response.data
      }
      if (Array.isArray(response)) {
        return response
      }
      return []
    },
    staleTime: 1000 * 60 * 2,
  })
}

export function useRDPaymentPreview(investmentId?: string) {
  return useMutation({
    mutationFn: async (payload: RDPaymentIntent) => {
      if (!investmentId) throw new Error('Investment ID is required')
      const response = await apiPost<RDPaymentPreviewResponse>(`/api/investments/${investmentId}/rd/payments/preview`, payload)
      return response
    },
  })
}

export function useCreateRDPayment(investmentId?: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ payload, idempotencyKey }: { payload: RDPaymentIntent; idempotencyKey: string }) => {
      if (!investmentId) throw new Error('Investment ID is required')
      const response = await apiPost<{
        success?: boolean;
        payment?: RDPaymentRecord;
        rdSummary?: RDSummary;
        idempotent?: boolean;
      }>(`/api/investments/${investmentId}/rd/payments`, payload, {
        headers: buildRDPaymentRequestHeaders(idempotencyKey),
      } as RequestInit)
      return response
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['rd-summary', investmentId] }),
        queryClient.invalidateQueries({ queryKey: ['rd-payments', investmentId] }),
      ])
      queryClient.invalidateQueries({ queryKey: ['investment', investmentId] })
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Unable to confirm RD payment.'
      if (message.toLowerCase().includes('duplicate') || message.toLowerCase().includes('already')) {
        toast.info('Payment already recorded', 'The payment was already saved and the latest RD data is being refreshed.')
      } else if (message.includes('Idempotency') || message.includes('different payload')) {
        toast.error('This payment cannot be retried', 'The request payload changed. Please review the payment details and start a new RD payment.')
      } else {
        toast.error('Payment confirmation failed', message)
      }
    },
  })
}

export function useUpdateRDAutoPay(investmentId?: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ enabled }: { enabled: boolean }) => {
      if (!investmentId) throw new Error('Investment ID is required')

      const response = await apiPatch<{ success?: boolean; data?: RDSummary; message?: string }>(
        `/api/investments/${investmentId}/rd/autopay`,
        buildRDAutoPayPayload(enabled),
      )

      return response
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['rd-summary', investmentId] }),
        queryClient.invalidateQueries({ queryKey: ['rd-payments', investmentId] }),
        queryClient.invalidateQueries({ queryKey: ['investment', investmentId] }),
      ])
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Unable to update RD AutoPay.'
      if (message.includes('403') || message.toLowerCase().includes('forbidden')) {
        toast.error('Permission denied', 'You are not allowed to change RD AutoPay settings.')
      } else if (message.includes('404') || message.toLowerCase().includes('not found')) {
        toast.error('AutoPay unavailable', 'This AutoPay setting is not available for this RD investment yet.')
      } else if (message.includes('409') || message.toLowerCase().includes('conflict')) {
        toast.error('AutoPay update conflict', 'This AutoPay setting could not be updated because the current RD state changed. Please refresh and try again.')
      } else if (message.toLowerCase().includes('network') || message.toLowerCase().includes('failed to fetch')) {
        toast.error('Network problem', 'AutoPay could not be updated because the network request failed.')
      } else {
        toast.error('AutoPay update failed', message)
      }
    },
  })
}
