import type { FundingPreviewData } from '../../types/investment'

interface FundingPreviewProps {
  preview: FundingPreviewData
  isConfirming?: boolean
  canConfirmHistorical?: boolean
  onConfirmHistorical?: () => void
  onCancelHistorical?: () => void
}

const formatPaise = (paise: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(paise / 100)

export default function FundingPreview({
  preview,
  isConfirming = false,
  canConfirmHistorical = false,
  onConfirmHistorical,
  onCancelHistorical,
}: FundingPreviewProps) {
  const previousPeriodRequiresConfirmation = preview.requiresHistoricalConfirmation && preview.previousPeriodAllocatedPaise > 0

  return (
    <div className="funding-preview" aria-live="polite">
      <div className="funding-preview-grid">
        <div className="funding-preview-row" ><span style={{ color: "var(--ink)" }}>Investment amount</span><strong>{formatPaise(preview.investmentAmountPaise)}</strong></div>
        <div className="funding-preview-row"><span style={{ color: "var(--ink)" }}>Current-month allocation</span><strong>{formatPaise(preview.currentMonthAllocatedPaise)}</strong></div>
        <div className="funding-preview-row"><span style={{ color: "var(--ink)" }}>Previous-months allocation</span><strong>{formatPaise(preview.previousPeriodAllocatedPaise)}</strong></div>
        <div className="funding-preview-row"><span style={{ color: "var(--ink)" }}>Total eligible funding</span><strong>{formatPaise(preview.totalAvailableEligiblePaise)}</strong></div>
      </div>

      {(preview.recurringPeriodMonths != null ||
        preview.recurringEntryCount != null ||
        preview.recurringMonthsPaid != null ||
        preview.paidMonths != null ||
        preview.remainingMonths != null) && (
        <div className="funding-preview-grid funding-preview-recurring">
          {preview.recurringPeriodMonths != null && (
            <div className="funding-preview-row">
              <span style={{ color: "var(--ink)" }}>Recurring period</span>
              <strong>{preview.recurringPeriodMonths} months</strong>
            </div>
          )}
          {preview.recurringEntryCount != null && (
            <div className="funding-preview-row">
              <span style={{ color: "var(--ink)" }}>Recurring entries</span>
              <strong>{preview.recurringEntryCount}</strong>
            </div>
          )}
          {preview.recurringMonthsPaid != null && (
            <div className="funding-preview-row">
              <span style={{ color: "var(--ink)" }}>Recurring months paid</span>
              <strong>{preview.recurringMonthsPaid}</strong>
            </div>
          )}
          {preview.paidMonths != null && (
            <div className="funding-preview-row">
              <span style={{ color: "var(--ink)" }}>Paid months</span>
              <strong>{preview.paidMonths}</strong>
            </div>
          )}
          {preview.remainingMonths != null && (
            <div className="funding-preview-row">
              <span style={{ color: "var(--ink)" }}>Remaining months</span>
              <strong>{preview.remainingMonths}</strong>
            </div>
          )}
        </div>
      )}

      {preview.previewPolicy && <p className="funding-preview-policy">{preview.previewPolicy}</p>}
      {preview.guarantee && <p className="funding-preview-guarantee">{preview.guarantee}</p>}

      {previousPeriodRequiresConfirmation && (
        <div className="funding-preview-historical" role="alert" aria-labelledby="historical-funding-title">
          <strong id="historical-funding-title">Confirm previous-period funding</strong>
          <p>
            This investment uses <strong>{formatPaise(preview.previousPeriodAllocatedPaise)}</strong> from a previous months balance.
            Review the allocation above, then confirm explicitly before the investment is created.
          </p>
          <div className="funding-preview-actions">
            <button
              type="button"
              className="button secondary"
              onClick={onCancelHistorical}
              disabled={isConfirming}
            >
              Cancel
            </button>
            {canConfirmHistorical && (
              <button
                type="button"
                className="button primary"
                onClick={onConfirmHistorical}
                disabled={isConfirming}
              >
                {isConfirming ? 'Creating...' : 'Confirm historical funding'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
