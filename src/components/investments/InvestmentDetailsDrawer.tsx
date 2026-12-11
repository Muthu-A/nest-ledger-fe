import { X, ExternalLink } from "lucide-react";
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { formatCurrency } from "../../utils/currency";
import { formatDate } from "../../utils/helpers";
import type { Investment } from "../../types/investment";
import { normalizeInvestmentCategory } from "./InvestmentForm";
import { toast } from '../../lib/toast';
import { useCreateRDPayment, useRDPaymentPreview, useRDPayments, useRDSummary, useUpdateRDAutoPay } from '../../hooks/useRDPayments';
import RDOverview from './rd/RDOverview';
import RDInstallmentSchedule from './rd/RDInstallmentSchedule';
import RDPaymentForm from './rd/RDPaymentForm';
import RDPaymentPreview from './rd/RDPaymentPreview';
import RDPaymentHistory from './rd/RDPaymentHistory';
import type { RDPaymentIntent, RDPaymentPreviewResponse } from '../../types/rd';

interface InvestmentDetailsDrawerProps {
  investment?: Investment | null;
  open: boolean;
  loading?: boolean;
  onClose: () => void;
  history?: any;
  onOpenContribution?: (investment: Investment) => void;
  onOpenUpdateBalance?: (investment: Investment) => void;
}

export default function InvestmentDetailsDrawer({
  investment,
  open,
  loading,
  onClose,
  history,
  onOpenContribution,
  onOpenUpdateBalance,
}: InvestmentDetailsDrawerProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [showPaymentPreview, setShowPaymentPreview] = useState(false);
  const [selectedInstallment, setSelectedInstallment] = useState<number | null>(null);
  const [paymentDraft, setPaymentDraft] = useState<RDPaymentIntent | null>(null);
  const [paymentPreview, setPaymentPreview] = useState<RDPaymentPreviewResponse | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);

  const investmentId = investment?._id ?? undefined;
  const isRD = normalizeInvestmentCategory(investment?.category) === 'rd';
  const rdInvestmentId = isRD ? investmentId : undefined;

  const rdSummaryQuery = useRDSummary(rdInvestmentId);
  const rdPaymentsQuery = useRDPayments(rdInvestmentId);
  const previewMutation = useRDPaymentPreview(rdInvestmentId);
  const createPaymentMutation = useCreateRDPayment(rdInvestmentId);
  const updateAutoPayMutation = useUpdateRDAutoPay(rdInvestmentId);

  const rdSummary = rdSummaryQuery.data ?? null;

  const getSafeText = (value: unknown, fallback = "—") => {
    if (typeof value === "string" || typeof value === "number") return String(value);
    return fallback;
  };

  const getCreatedByName = (createdBy: unknown) => {
    if (typeof createdBy === "string") return createdBy;
    if (createdBy && typeof createdBy === "object") {
      const creator = createdBy as { name?: unknown };
      return typeof creator.name === "string" ? creator.name : "You";
    }
    return "You";
  };
  const rdPayments = rdPaymentsQuery.data ?? [];

  const resetRDFlow = () => {
    setShowPaymentForm(false);
    setShowPaymentPreview(false);
    setSelectedInstallment(null);
    setPaymentDraft(null);
    setPaymentPreview(null);
    setIdempotencyKey(null);
  };

  const handleRecordPayment = (installmentNumber: number) => {
    setSelectedInstallment(installmentNumber);
    setPaymentDraft({
      installmentNumber,
      paidDate: new Date().toISOString().slice(0, 10),
      amountPaid: 0,
      status: 'PARTIAL',
      notes: '',
    });
    setShowPaymentForm(true);
    setShowPaymentPreview(false);
  };

  const handlePreview = async (payload: RDPaymentIntent) => {
    setPaymentDraft(payload);
    try {
      const result = await previewMutation.mutateAsync(payload);
      setPaymentPreview(result);
      setShowPaymentPreview(true);
      setShowPaymentForm(false);
    } catch (error: any) {
      const message = error?.message || 'Unable to generate RD payment preview.';
      toast.error('Preview failed', message);
    }
  };

  const handleConfirmPayment = async () => {
    if (!paymentDraft) {
      toast.error('Payment details missing', 'Please review the RD payment before confirming.');
      return;
    }

    const key = idempotencyKey || (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `rd-${Date.now()}-${Math.random().toString(16).slice(2)}`);
    setIdempotencyKey(key);

    try {
      const result = await createPaymentMutation.mutateAsync({
        payload: paymentDraft,
        idempotencyKey: key,
      });

      if (result?.success) {
        toast.success('RD payment recorded', 'The payment was confirmed and the RD summary has been refreshed.');
      }

      await queryClient.invalidateQueries({ queryKey: ['rd-summary', investmentId] });
      await queryClient.invalidateQueries({ queryKey: ['rd-payments', investmentId] });
      resetRDFlow();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to confirm RD payment.';
      if (message.includes('IDEMPOTENCY_KEY_CONFLICT') || message.includes('different payload')) {
        toast.error('Payment operation conflict', 'This payment operation changed and cannot be retried with the current request. Please review the payment details and start a new payment.');
        return;
      }
      if (message.toLowerCase().includes('duplicate') || message.toLowerCase().includes('already')) {
        toast.info('Payment already recorded', 'The backend has already stored this payment. Refreshing RD summary and history.');
        await queryClient.invalidateQueries({ queryKey: ['rd-summary', investmentId] });
        await queryClient.invalidateQueries({ queryKey: ['rd-payments', investmentId] });
        resetRDFlow();
        return;
      }
      toast.error('Confirmation failed', message);
    }
  };

  const handleAutoPayToggle = async (enabled: boolean) => {
    await updateAutoPayMutation.mutateAsync({ enabled });
  };

  if (!open) return null;

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <aside
        className="details-drawer"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="drawer-header">
          <div>
            <p className="eyebrow">Investment details</p>
            <h2>{investment?.investmentName || "Investment history"}</h2>
          </div>
          <button type="button" className="drawer-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="drawer-content">
          {loading && !investment ? (
            <div className="drawer-loading">
              <p>Loading history...</p>
            </div>
          ) : (
            <>
              {isRD ? (
                <>
                  <RDOverview
                    investment={investment}
                    summary={rdSummary}
                    isLoading={rdSummaryQuery.isLoading}
                    isUpdatingAutoPay={updateAutoPayMutation.isPending}
                    onToggleAutoPay={handleAutoPayToggle}
                  />
                  <RDInstallmentSchedule
                    investment={investment}
                    summary={rdSummary}
                    onRecordPayment={handleRecordPayment}
                  />
                  <RDPaymentHistory payments={rdPayments} summary={rdSummary} isLoading={rdPaymentsQuery.isLoading} />
                  {showPaymentForm && selectedInstallment !== null && (
                    <RDPaymentForm
                      installmentNumber={selectedInstallment}
                      initialValues={paymentDraft ?? undefined}
                      onPreview={handlePreview}
                      onCancel={() => {
                        setShowPaymentForm(false);
                        setSelectedInstallment(null);
                        setPaymentDraft(null);
                      }}
                    />
                  )}
                  {showPaymentPreview && paymentPreview && (
                    <RDPaymentPreview
                      preview={paymentPreview}
                      onBack={() => {
                        setShowPaymentPreview(false);
                        setShowPaymentForm(true);
                      }}
                      onConfirm={handleConfirmPayment}
                      isConfirming={createPaymentMutation.isPending}
                    />
                  )}
                </>
              ) : (
                <>
                  <section className="drawer-section">
                <h3>Investment information</h3>
                <div className="drawer-row">
                     <span>Category</span>
                     <strong>{getSafeText(investment?.category)}</strong>
                </div>
                <div className="drawer-row">
                     <span>Platform</span>
                     <strong>{getSafeText(investment?.platform)}</strong>
                </div>
                <div className="drawer-row">
                     <span>Amount invested</span>
                     <strong>
                       {formatCurrency(investment?.amountInvested ?? 0)}
                     </strong>
                </div>
                <div className="drawer-row">
                     <span>Current value</span>
                     <strong>
                       {formatCurrency(investment?.currentValue ?? 0)}
                     </strong>
                </div>
                <div className="drawer-row">
                     <span>Gain/Loss</span>
                     <strong>
                       {formatCurrency(
                         (investment?.currentValue ?? 0) -
                           (investment?.amountInvested ?? 0),
                       )}
                     </strong>
                </div>
                <div className="drawer-row">
                     <span>Purchase date</span>
                     <strong>
                       {investment?.purchaseDate
                         ? formatDate(investment.purchaseDate)
                         : "—"}
                     </strong>
                </div>
                <div className="drawer-row">
                     <span>Frequency</span>
                     <strong>{getSafeText(investment?.frequency)}</strong>
                </div>
                {normalizeInvestmentCategory(investment?.category) === 'gold' && (() => {
                  const recurring = (investment as any)?.recurringGold ?? {};
                  const recurringPeriodMonths = (investment as any)?.recurringPeriodMonths ?? recurring.recurringPeriodMonths;
                  const recurringEntryCount = (investment as any)?.recurringEntryCount ?? recurring.recurringEntryCount;
                  const recurringEndDate = (investment as any)?.recurringEndDate ?? recurring.recurringEndDate;
                  const recurringMonthsPaid = (investment as any)?.recurringMonthsPaid ?? recurring.recurringMonthsPaid;
                  const paidMonths = (investment as any)?.paidMonths ?? recurring.paidMonths;
                  const remainingMonths = (investment as any)?.remainingMonths ?? recurring.remainingMonths;
                  const recurringNextEntryDate = (investment as any)?.recurringNextEntryDate ?? recurring.recurringNextEntryDate;
                  return (
                  <>
                    {recurringPeriodMonths != null && (
                      <div className="drawer-row">
                        <span>Recurring period</span>
                        <strong>{recurringPeriodMonths} months</strong>
                      </div>
                    )}
                    {recurringEntryCount != null && (
                      <div className="drawer-row">
                        <span>Recurring entries</span>
                        <strong>{recurringEntryCount}</strong>
                      </div>
                    )}
                    {recurringNextEntryDate != null && (
                      <div className="drawer-row">
                        <span>Next recurring entry</span>
                        <strong>{formatDate(recurringNextEntryDate)}</strong>
                      </div>
                    )}
                    {recurringEndDate != null && (
                      <div className="drawer-row">
                        <span>Recurring end date</span>
                        <strong>{formatDate(recurringEndDate)}</strong>
                      </div>
                    )}
                    {recurringMonthsPaid != null && (
                      <div className="drawer-row">
                        <span>Recurring months paid</span>
                        <strong>{recurringMonthsPaid}</strong>
                      </div>
                    )}
                    {paidMonths != null && (
                      <div className="drawer-row">
                        <span>Paid months</span>
                        <strong>{paidMonths}</strong>
                      </div>
                    )}
                    {remainingMonths != null && (
                      <div className="drawer-row">
                        <span>Remaining months</span>
                        <strong>{remainingMonths}</strong>
                      </div>
                    )}
                  </>
                  );
                })()}
                 </section>

                 <section className="drawer-section">
              <h3>Performance summary</h3>
              <div className="drawer-row">
                     <span>Status</span>
                     <strong>{getSafeText(investment?.status)}</strong>
              </div>
              {/* {investment?.reminderDate && (
              <div className="drawer-row">
                     <span>Reminder</span>
                     <strong>
                       {investment?.reminderEnabled
                         ? formatDate(investment.reminderDate) || "Active"
                         : "Off"}
                     </strong>
              </div>
              )} */}
              <div className="drawer-row">
                     <span>Next reminder</span>
                     <strong>
                       {((investment as any)?.nextRemainderDate ??
                         (investment as any)?.recurringNextEntryDate ??
                         investment?.nextReminderDate)
                         ? formatDate(
                             (investment as any)?.nextRemainderDate ??
                             (investment as any)?.recurringNextEntryDate ??
                             investment?.nextReminderDate,
                           )
                         : "—"}
                     </strong>
              </div>
              <div className="drawer-row">
                     <span>Created by</span>
                     <strong>
                       {getCreatedByName(investment?.createdBy)}
                     </strong>
              </div>
              <div className="drawer-row">
                     <span>Created</span>
                     <strong>
                       {investment?.createdAt
                         ? formatDate(investment.createdAt)
                         : "—"}
                     </strong>
              </div>
              <div className="drawer-row">
                     <span>Updated</span>
                     <strong>
                       {investment?.updatedAt
                         ? formatDate(investment.updatedAt)
                         : "—"}
                     </strong>
              </div>
                 </section>

                 <section className="drawer-section">
                   <h3>Notes</h3>
                   <p className="drawer-notes">
                     {investment?.notes || "No notes added for this investment."}
                   </p>
                 </section>

              {/* FD/RD specific details */}
              {(() => {
                const norm = normalizeInvestmentCategory(investment?.category);
                if (norm === "fd") {
                  const fd = (investment as any).fd || {};
                  return (
                    <>
                      <section className="drawer-section">
                        <h3>Investment details</h3>
                        <div className="drawer-row">
                          <span>Principal</span>
                          <strong>
                            {formatCurrency(
                              fd.principalAmount ??
                                investment?.amountInvested ??
                                0,
                            )}
                          </strong>
                        </div>
                        <div className="drawer-row">
                          <span>Interest rate</span>
                          <strong>
                            {(fd.interestRate ?? 0).toFixed
                              ? `${(fd.interestRate ?? 0).toFixed(2)}%`
                              : `${fd.interestRate ?? 0}%`}
                          </strong>
                        </div>
                        <div className="drawer-row">
                          <span>Start date</span>
                          <strong>
                            {investment?.purchaseDate
                              ? formatDate(investment.purchaseDate)
                              : fd.startDate
                                ? formatDate(fd.startDate)
                                : "—"}
                          </strong>
                        </div>
                        <div className="drawer-row">
                          <span>Tenure</span>
                          <strong>
                            {fd.tenureValue
                              ? `${fd.tenureValue} ${fd.tenureUnit || "months"}`
                              : fd.tenureMonths
                                ? `${fd.tenureMonths} months`
                                : "—"}
                          </strong>
                        </div>
                        <div className="drawer-row">
                          <span>Bank</span>
                          <strong>{fd.bankName || "—"}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>Auto renewal</span>
                          <strong>{fd.autoRenewal ? "Yes" : "No"}</strong>
                        </div>
                      </section>

                      <section className="drawer-section">
                        <h3>Returns</h3>
                        <div className="drawer-row">
                          <span>Total interest</span>
                          <strong>
                            {formatCurrency(
                              fd.totalInterest ??
                                (investment as any).totalInterest ??
                                0,
                            )}
                          </strong>
                        </div>
                        <div className="drawer-row">
                          <span>Maturity amount</span>
                          <strong>
                            {formatCurrency(
                              fd.maturityAmount ??
                                (investment as any).maturityAmount ??
                                0,
                            )}
                          </strong>
                        </div>
                        <div className="drawer-row">
                          <span>Maturity date</span>
                          <strong>
                            {fd.maturityDate
                              ? formatDate(fd.maturityDate)
                              : investment?.maturityDate
                                ? formatDate(investment.maturityDate)
                                : "—"}
                          </strong>
                        </div>
                      </section>

                      <section className="drawer-section">
                        <h3>Timeline</h3>
                        <div className="drawer-row">
                          <span>Start date</span>
                          <strong>
                            {investment?.purchaseDate
                              ? formatDate(investment.purchaseDate)
                              : fd.startDate
                                ? formatDate(fd.startDate)
                                : "—"}
                          </strong>
                        </div>
                        <div className="drawer-row">
                          <span>Maturity date</span>
                          <strong>
                            {fd.maturityDate
                              ? formatDate(fd.maturityDate)
                              : investment?.maturityDate
                                ? formatDate(investment.maturityDate)
                                : "—"}
                          </strong>
                        </div>
                      </section>
                    </>
                  );
                }

                if (norm === "rd") {
                  const rd = (investment as any).rd || {};
                  return (
                    <>
                      <section className="drawer-section">
                        <h3>Investment details</h3>
                        <div className="drawer-row">
                          <span>Monthly installment</span>
                          <strong>
                            {formatCurrency(
                              rd.monthlyInstallment ??
                                investment?.amountInvested ??
                                0,
                            )}
                          </strong>
                        </div>
                        <div className="drawer-row">
                          <span>Number of installments</span>
                          <strong>
                            {rd.tenureValue ?? rd.numberOfInstallments ?? "—"}
                          </strong>
                        </div>
                        <div className="drawer-row">
                          <span>Total deposited</span>
                          <strong>
                            {formatCurrency(
                              rd.totalDeposited ??
                                (investment as any).totalDeposited ??
                                0,
                            )}
                          </strong>
                        </div>
                        <div className="drawer-row">
                          <span>Interest rate</span>
                          <strong>
                            {(rd.interestRate ?? 0).toFixed
                              ? `${(rd.interestRate ?? 0).toFixed(2)}%`
                              : `${rd.interestRate ?? 0}%`}
                          </strong>
                        </div>
                      </section>

                      <section className="drawer-section">
                        <h3>Returns</h3>
                        <div className="drawer-row">
                          <span>Interest earned</span>
                          <strong>
                            {formatCurrency(
                              rd.totalInterest ??
                                (investment as any).totalInterest ??
                                0,
                            )}
                          </strong>
                        </div>
                        <div className="drawer-row">
                          <span>Maturity amount</span>
                          <strong>
                            {formatCurrency(
                              rd.maturityAmount ??
                                (investment as any).maturityAmount ??
                                0,
                            )}
                          </strong>
                        </div>
                        <div className="drawer-row">
                          <span>Maturity date</span>
                          <strong>
                            {rd.maturityDate
                              ? formatDate(rd.maturityDate)
                              : investment?.maturityDate
                                ? formatDate(investment.maturityDate)
                                : "—"}
                          </strong>
                        </div>
                      </section>

                      <section className="drawer-section">
                        <h3>Timeline</h3>
                        <div className="drawer-row">
                          <span>Start date</span>
                          <strong>
                            {investment?.purchaseDate
                              ? formatDate(investment.purchaseDate)
                              : rd.startDate
                                ? formatDate(rd.startDate)
                                : "—"}
                          </strong>
                        </div>
                        <div className="drawer-row">
                          <span>Next installment</span>
                          <strong>
                            {(investment as any).nextInstallmentDate
                              ? formatDate(
                                  (investment as any).nextInstallmentDate,
                                )
                              : "—"}
                          </strong>
                        </div>
                        <div className="drawer-row">
                          <span>Maturity date</span>
                          <strong>
                            {rd.maturityDate
                              ? formatDate(rd.maturityDate)
                              : investment?.maturityDate
                                ? formatDate(investment.maturityDate)
                                : "—"}
                          </strong>
                        </div>
                      </section>
                    </>
                  );
                }

                if (norm === "post office") {
                  const po = (investment as any).postOffice || {};
                  return (
                    <>
                      <section className="drawer-section">
                        <h3>Post Office details</h3>
                        <div className="drawer-row">
                          <span>Scheme</span>
                          <strong>{po.scheme || investment?.type || 'Post Office'}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>Amount invested</span>
                          <strong>{formatCurrency(po.amountInvested ?? investment?.amountInvested ?? 0)}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>Current value</span>
                          <strong>{formatCurrency(po.currentValue ?? investment?.currentValue ?? 0)}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>Interest rate</span>
                          <strong>{po.interestRate ? `${Number(po.interestRate).toFixed(2)}%` : po.rateSnapshot?.rate ? `${Number(po.rateSnapshot.rate).toFixed(2)}%` : '—'}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>Maturity value</span>
                          <strong>{formatCurrency(po.maturityValue ?? (investment as any).maturityValue ?? 0)}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>Maturity date</span>
                          <strong>{po.maturityDate ? formatDate(po.maturityDate) : investment?.maturityDate ? formatDate(investment.maturityDate) : '—'}</strong>
                        </div>
                      </section>

                      <section className="drawer-section">
                        <h3>Additional</h3>
                        {po.monthlyInterest !== undefined && (
                          <div className="drawer-row">
                            <span>Expected monthly income</span>
                            <strong>{formatCurrency(po.monthlyInterest)}</strong>
                          </div>
                        )}
                        {po.quarterlyInterest !== undefined && (
                          <div className="drawer-row">
                            <span>Expected quarterly income</span>
                            <strong>{formatCurrency(po.quarterlyInterest)}</strong>
                          </div>
                        )}
                        {po.totalContributed !== undefined && (
                          <div className="drawer-row">
                            <span>Total contributions</span>
                            <strong>{formatCurrency(po.totalContributed)}</strong>
                          </div>
                        )}
                        {po.interestEarned !== undefined && (
                          <div className="drawer-row">
                            <span>Interest earned</span>
                            <strong>{formatCurrency(po.interestEarned)}</strong>
                          </div>
                        )}
                        {po.rateSnapshot && (
                          <div className="drawer-row">
                            <span>Rate information</span>
                            <strong>{po.rateSnapshot.rate ? `${Number(po.rateSnapshot.rate).toFixed(2)}%` : '—'}</strong>
                          </div>
                        )}
                      </section>
                    </>
                  )
                }

                if (norm === "ppf") {
                  const ppf = (investment as any).ppf || {};
                  return (
                    <>
                      <section className="drawer-section">
                        <h3>{t('investments.ppf')}</h3>
                        <div className="drawer-row">
                          <span>{t('investments.investmentDate')}</span>
                          <strong>{ppf.investmentDate ? formatDate(ppf.investmentDate) : investment?.purchaseDate ? formatDate(investment.purchaseDate) : '—'}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>{t('investments.interestRate')}</span>
                          <strong>{ppf.interestRate ? `${Number(ppf.interestRate).toFixed(2)}%` : '—'}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>{t('investments.totalContributions')}</span>
                          <strong>{formatCurrency(ppf.totalContributed ?? 0)}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>{t('investments.currentValue')}</span>
                          <strong>{formatCurrency(ppf.currentValue ?? investment?.currentValue ?? 0)}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>{t('investments.interestEarned') ?? 'Interest earned'}</span>
                          <strong>{formatCurrency(ppf.interestEarned ?? 0)}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>{t('investments.projectedMaturityValue')}</span>
                          <strong>{formatCurrency(ppf.maturityValue ?? 0)}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>{t('investments.maturityValue') ?? 'Maturity date'}</span>
                          <strong>{ppf.maturityDate ? formatDate(ppf.maturityDate) : '—'}</strong>
                        </div>
                      </section>

                      <section className="drawer-section">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <h3 style={{ margin: 0 }}>{t('investments.contributionHistory') || t('goals.contributionHistory')}</h3>
                          {typeof onOpenContribution === 'function' && investment && (
                            <button
                              type="button"
                              className="button small"
                              onClick={() => onOpenContribution(investment)}
                              aria-label={t('investments.addContribution')}
                            >
                              {t('investments.addContribution')}
                            </button>
                          )}
                        </div>

                        {history && history.length > 0 ? (
                          <div className="transaction-list">
                            {history.map((transaction: any) => (
                              <div key={transaction.id} className="transaction-item">
                                <div>
                                  <strong>{transaction.type || transaction.category}</strong>
                                  <p>{formatDate(transaction.purchaseDate)}</p>
                                </div>
                                <div>
                                  <strong>{formatCurrency(transaction.amountInvested)}</strong>
                                  <p style={{ color: "green" }}>By {getCreatedByName(transaction?.createdBy)}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="drawer-empty">{t('investments.noContributionsAvailable')}</p>
                        )}
                      </section>
                    </>
                  );
                }

                if (norm === "savings account") {
                  const s = (investment as any).savingsAccount || {};
                  return (
                    <>
                      <section className="drawer-section">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <h3 style={{ margin: 0 }}>{t('investments.savingsAccount')}</h3>
                          {typeof onOpenUpdateBalance === 'function' && investment && (
                            <button
                              type="button"
                              className="button small"
                              onClick={() => onOpenUpdateBalance(investment)}
                              aria-label={t('investments.updateBalance')}
                            >
                              {t('investments.updateBalance')}
                            </button>
                          )}
                        </div>

                        <div className="drawer-row">
                          <span>{t('investments.bankInstitution')}</span>
                          <strong>{s.bankName || investment?.platform || '—'}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>{t('investments.accountName')}</span>
                          <strong>{s.accountName || investment?.investmentName || '—'}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>{t('investments.currentBalance')}</span>
                          <strong>{formatCurrency(s.currentBalance ?? investment?.currentValue ?? 0)}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>{t('investments.interestRate')}</span>
                          <strong>{s.interestRate ? `${Number(s.interestRate).toFixed(2)}%` : '—'}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>{t('investments.estimatedInterest')}</span>
                          <strong>{formatCurrency(s.estimatedInterest ?? 0)}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>{t('investments.lastUpdated')}</span>
                          <strong>{s.lastUpdated ? formatDate(s.lastUpdated) : investment?.updatedAt ? formatDate(investment.updatedAt) : '—'}</strong>
                        </div>
                      </section>
                    </>
                  );
                }

                if (norm === "t-bill") {
                  const tb = (investment as any).tbill || {};
                  return (
                    <>
                      <section className="drawer-section">
                        <h3>{t('investments.tBill')}</h3>
                        <div className="drawer-row">
                          <span>{t('investments.faceValue')}</span>
                          <strong>{formatCurrency(tb.faceValue ?? 0)}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>{t('investments.purchasePrice')}</span>
                          <strong>{formatCurrency(tb.purchasePrice ?? 0)}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>{t('investments.discount')}</span>
                          <strong>{formatCurrency(tb.discount ?? ((tb.faceValue ?? 0) - (tb.purchasePrice ?? 0)))}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>{t('investments.yieldRate')}</span>
                          <strong>{tb.yieldRate ? `${Number(tb.yieldRate).toFixed(2)}%` : '—'}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>{t('investments.investmentDate')}</span>
                          <strong>{tb.investmentDate ? formatDate(tb.investmentDate) : investment?.purchaseDate ? formatDate(investment.purchaseDate) : '—'}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>{t('investments.maturityValue')}</span>
                          <strong>{tb.maturityDate ? formatDate(tb.maturityDate) : '—'}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>{t('investments.currentValue')}</span>
                          <strong>{formatCurrency(tb.currentValue ?? investment?.currentValue ?? 0)}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>{t('investments.maturityValue')}</span>
                          <strong>{formatCurrency(tb.maturityValue ?? 0)}</strong>
                        </div>
                        <div className="drawer-row">
                          <span>{t('investments.expectedProfit')}</span>
                          <strong>{formatCurrency(tb.expectedProfit ?? ((tb.maturityValue ?? 0) - (tb.purchasePrice ?? 0)))}</strong>
                        </div>
                      </section>
                    </>
                  );
                }

                return null;
              })()}
                </>
              )}
              <section className="drawer-section">
                <div className="drawer-section-header">
                  <h3 style={{ fontWeight: "bold", color: "var(--text)" }}>
                    Transaction history
                  </h3>
                </div>
                {history && history.length > 0 ? (
                  <div className="transaction-list">
                    {history.map((transaction: any) => (
                      <div key={transaction.id} className="transaction-item">
                        <div>
                          <strong>{transaction.category}</strong>
                          {transaction.category === "Gold" &&
                            transaction.goldPurity && (
                              <p style={{ color: "var(--text-muted)" }}>
                                Purity: {transaction.goldPurity}
                              </p>
                            )}
                          {transaction.category === "Gold" &&
                            transaction.goldWeightGrams && (
                              <p style={{ color: "var(--text-muted)" }}>
                                Weight:{" "}
                                {Math.abs(transaction.goldWeightGrams).toFixed(
                                  3,
                                )}{" "}
                                g
                              </p>
                            )}
                          <p>{formatDate(transaction.purchaseDate)}</p>
                        </div>

                        <div>
                          {transaction.category === "FD" ? (
                            <strong>
                              {formatCurrency(transaction.principalAmount)}
                            </strong>
                          ) :transaction.category === "RD" ? (
                            <strong>
                              {formatCurrency(transaction.monthlyInstallment)}
                            </strong>
                          ) : (
                            <strong>
                              {formatCurrency(transaction.amountInvested)}
                            </strong>
                          )}

                          <p style={{ color: "green" }}>
                            By {getCreatedByName(transaction?.createdBy)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="drawer-empty">
                    No transaction records available.
                  </p>
                )}
              </section>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
