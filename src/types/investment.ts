export type InvestmentCategory =
  | "Gold"
  | "Mutual Fund"
  | "SIP"
  | "Stocks"
  | "FD"
  | "RD"
  | "PPF"
  | "EPF"
  | "Crypto"
  | "Real Estate"
  | "Emergency Fund"
  | "Post Office"
  | "Savings Account"
  | "T-Bill"
  | "Others";

export type InvestmentFrequency = "One Time" | "Monthly" | "Quarterly" | "Yearly";

export interface InvestmentTransaction {
  id: string;
  date: string;
  amount: number;
  type: string;
  notes?: string;
}

export type PostOfficeScheme =
  | "TD"
  | "NSC"
  | "KVP"
  | "MIS"
  | "PPF"
  | "SCSS"
  | "SSA";

export interface PostOfficeInvestment {
  scheme: PostOfficeScheme;
  amountInvested?: number;
  investmentDate?: string; // purchase/opening date
  tenure?: number; // in years where applicable
  interestRate?: number;
  maturityDate?: string;
  maturityValue?: number;
  currentValue?: number;
  monthlyInterest?: number;
  quarterlyInterest?: number;
  totalContributed?: number;
  interestEarned?: number;
  rateSnapshot?: {
    rate?: number;
    period?: string;
    source?: string;
  };
}

export interface PPFInvestment {
  investmentDate?: string;
  initialContribution?: number;
  interestRate?: number;
  totalContributed?: number;
  currentValue?: number;
  interestEarned?: number;
  maturityDate?: string;
  maturityValue?: number;
}

export interface SavingsAccountInvestment {
  bankName?: string;
  accountName?: string;
  accountLast4?: string;
  initialBalance?: number;
  currentBalance?: number;
  interestRate?: number;
  estimatedInterest?: number;
  lastUpdated?: string;
}

export interface TBillInvestment {
  investmentDate?: string;
  tenureDays?: number;
  faceValue?: number;
  purchasePrice?: number;
  yieldRate?: number;
  discount?: number;
  currentValue?: number;
  maturityDate?: string;
  maturityValue?: number;
  expectedProfit?: number;
}

export interface Investment {
  nextReminderDate: string;
  _id: string;
  investmentName: string;
  category: InvestmentCategory;
  type?: string;
  amountInvested: number;
  currentValue: number;
  platform?: string;
  frequency: InvestmentFrequency;
  purchaseDate: string;
  status: string;
  reminderEnabled: boolean;
  reminderDate?: string;
  notes?: string;
  isAutoMark?: boolean;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  transactions?: InvestmentTransaction[];
  isGrouped?: boolean;
  // optional post office details
  postOffice?: PostOfficeInvestment;
  // specific investment payloads
  ppf?: PPFInvestment;
  savingsAccount?: SavingsAccountInvestment;
  tbill?: TBillInvestment;
}

export interface InvestmentDashboardSummary {
  monthlyInvested: any;
  thisMonthGainPercentage: any;
  thisMonthGain: any;
  totalInvestments: any;
  gain: any;
  currentPortfolioValue: any;
  totalInvested: number;
  totalCurrentValue: number;
  totalGain: number;
  gainPercentage: number;
  thisMonthInvestment: number;
  monthlyComparisonPercentage: number;
}

export interface InvestmentAllocationPoint {
  category: InvestmentCategory;
  value: number;
  percentage: number;
}

export interface InvestmentTrendPoint {
  month: string;
  invested: number;
  currentValue: number;
}

export interface InvestmentReminder {
  id: string;
  name: string;
  amount: number;
  reminderDate: string;
  frequency: InvestmentFrequency;
}
