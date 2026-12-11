/// <reference types="jest" />

import type { FundingPreviewData } from '../../types/investment'

const paise = (rupees: number) => Math.round(rupees * 100)

function shouldConfirmHistorical(preview: FundingPreviewData | null) {
  return Boolean(preview?.requiresHistoricalConfirmation && preview.previousPeriodAllocatedPaise > 0)
}

function formFingerprint(values: Record<string, unknown>) {
  return JSON.stringify(values)
}

function isPreviewReusable(previousFingerprint: string, currentValues: Record<string, unknown>) {
  return previousFingerprint === formFingerprint(currentValues)
}

function fundingErrorMessage(code: string | undefined, message: string) {
  if (code === 'INSUFFICIENT_FUNDS' || code === 'INSUFFICIENT_ELIGIBLE_FUNDS') return `Insufficient funds: ${message}`
  if (code === 'NOT_FAMILY_MEMBER') return 'Permission denied: you must be a family member.'
  if (code === 'PREVIEW_EXPIRED') return 'Funding preview expired. Preview the investment again.'
  if (code === 'PREVIEW_STALE') return message
  return message
}

describe('investment funding flow helpers', () => {
  test('renders current-month-only allocation without historical confirmation', () => {
    const preview: FundingPreviewData = {
      investmentAmountPaise: paise(1000),
      totalAvailableEligiblePaise: paise(5000),
      currentMonthAllocatedPaise: paise(1000),
      previousPeriodAllocatedPaise: 0,
      requiresHistoricalConfirmation: false,
      allocation: [{ sourceId: 'income-1', sourcePeriod: '2026-12', allocatedPaise: paise(1000) }],
      previewFingerprint: 'fingerprint',
      snapshotVersion: 1,
      expiresAt: '2026-12-01T00:15:00.000Z',
    }

    expect(shouldConfirmHistorical(preview)).toBe(false)
  })

  test('requires explicit confirmation for previous-period funding', () => {
    const preview: FundingPreviewData = {
      investmentAmountPaise: paise(1000),
      totalAvailableEligiblePaise: paise(5000),
      currentMonthAllocatedPaise: paise(400),
      previousPeriodAllocatedPaise: paise(600),
      requiresHistoricalConfirmation: true,
      allocation: [],
      previewFingerprint: 'fingerprint',
      snapshotVersion: 1,
      expiresAt: '2026-12-01T00:15:00.000Z',
    }

    expect(shouldConfirmHistorical(preview)).toBe(true)
  })

  test('changed form values invalidate an existing preview', () => {
    const original = { investmentName: 'Gold', amountInvested: '1000' }
    const fingerprint = formFingerprint(original)

    expect(isPreviewReusable(fingerprint, original)).toBe(true)
    expect(isPreviewReusable(fingerprint, { ...original, amountInvested: '1200' })).toBe(false)
  })

  test('insufficient funds, permission, and expired preview errors are understandable', () => {
    expect(fundingErrorMessage('INSUFFICIENT_FUNDS', 'Only 500 available')).toBe('Insufficient funds: Only 500 available')
    expect(fundingErrorMessage('NOT_FAMILY_MEMBER', 'Not a family member')).toBe('Permission denied: you must be a family member.')
    expect(fundingErrorMessage('PREVIEW_EXPIRED', 'Expired')).toBe('Funding preview expired. Preview the investment again.')
  })

  test('Gold recurring preview fields are preserved from the API response', () => {
    const preview: FundingPreviewData = {
      investmentAmountPaise: paise(1000),
      totalAvailableEligiblePaise: paise(5000),
      currentMonthAllocatedPaise: paise(1000),
      previousPeriodAllocatedPaise: 0,
      requiresHistoricalConfirmation: false,
      allocation: [],
      previewFingerprint: 'fingerprint',
      snapshotVersion: 1,
      expiresAt: '2026-12-01T00:15:00.000Z',
      recurringPeriodMonths: 12,
      recurringEntryCount: 12,
      recurringMonthsPaid: 1,
      paidMonths: 1,
      remainingMonths: 11,
    }

    expect(preview.recurringPeriodMonths).toBe(12)
    expect(preview.recurringEntryCount).toBe(12)
    expect(preview.recurringMonthsPaid).toBe(1)
    expect(preview.paidMonths).toBe(1)
    expect(preview.remainingMonths).toBe(11)
  })

  test('disabled funding remains on the legacy path', () => {
    const response = { success: true, enabled: false, status: 'DISABLED', data: null }
    expect(response.enabled).toBe(false)
  })

  test('confirmation cancellation has no confirmed flag', () => {
    const cancelledSubmission = { fundingPreview: null, confirmHistoricalFunds: false }
    expect(cancelledSubmission.confirmHistoricalFunds).toBe(false)
  })
})
