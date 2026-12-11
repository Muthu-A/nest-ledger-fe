export type RDPaymentStatus = 'PAID' | 'PARTIAL' | 'EXTRA' | 'REFUNDED';

export interface RDPaymentIntent {
  installmentNumber: number;
  paidDate: string;
  amountPaid: number;
  status: RDPaymentStatus;
  notes?: string;
}

export interface RDAutoPayConfig {
  autopayEnabled?: boolean;
  autopayEnabledAt?: string | null;
  autopayDisabledAt?: string | null;
  autopayUpdatedBy?: string | null;
  autopayVersion?: number;
}

export interface RDSummary extends RDAutoPayConfig {
  plannedPrincipal?: number;
  actualDeposited?: number;
  currentValue?: number;
  profitLoss?: number;
  maturityAmount?: number;
  paidInstallments?: number;
  partialInstallments?: number;
  missedInstallments?: number;
  remainingDue?: number;
  excessPayment?: number;
  paymentLedgerState?: string;
  [key: string]: unknown;
}

export interface RDPaymentRecord {
  id?: string;
  _id?: string;
  investmentId?: string;
  installmentNumber?: number;
  dueDate?: string;
  paidDate?: string;
  amountDue?: number;
  amountPaid?: number;
  status?: string;
  source?: string;
  notes?: string;
  createdBy?: string | { name?: string };
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
}

export interface RDPaymentPreviewData {
  investmentId?: string;
  familyId?: string;
  plannedPrincipal?: number;
  monthlyInstallment?: number;
  totalInstallments?: number;
  startDate?: string;
  maturityDate?: string;
  installments?: Array<Record<string, any>>;
  summary?: RDSummary;
  [key: string]: any;
}

export interface RDPaymentPreviewResponse {
  success?: boolean;
  preview?: RDPaymentPreviewData;
  warnings?: string[];
  message?: string;
  [key: string]: any;
}
