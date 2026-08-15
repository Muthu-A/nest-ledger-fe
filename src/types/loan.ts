export type LoanType = 'lent' | 'borrowed'
export type LoanStatus = 'pending' | 'partial' | 'settled'

export interface Loan {
  _id: string
  type: LoanType
  personName: string
  amount: number
  amountSettled: number
  status: LoanStatus
  dueDate: string | null
  notes?: string | null
  createdAt: string
  loanStatus: string
}

export interface LoanSummary {
  totalLent: number
  totalBorrowed: number
  totalPendingToReceive: number
  totalPendingToPay: number
}

export interface LoanListResponse {
  loans: Loan[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface LoanCreatePayload {
  type: LoanType
  personName: string
  amount: number
  dueDate?: string | null
  notes?: string | null
}

export interface LoanRepaymentPayload {
  amount: number
  date: string
  notes?: string | null
}
