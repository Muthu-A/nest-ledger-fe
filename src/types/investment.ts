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
  | "Others";

export type InvestmentFrequency = "One Time" | "Monthly" | "Quarterly" | "Yearly";

export interface InvestmentTransaction {
  id: string;
  date: string;
  amount: number;
  type: string;
  notes?: string;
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
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  transactions?: InvestmentTransaction[];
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
