// Summary
export interface Summary {
  financialHealthScore: number
  overallStatus: string
  message: string
}

// Spending insights
export interface SpendingInsight {
  title: string
  description: string
}

// Goal insights
export interface GoalInsight {
  goalName: string
  description: string
  status?: string
}

// Investment insights
export interface InvestmentInsight {
  title: string
  description: string
}

// Emergency fund insights
export interface EmergencyFundInsight {
  title: string
  description: string
}

// Savings tip
export interface SavingsTip {
  title: string
  description: string
}

// Achievement
export interface Achievement {
  title: string
  description: string
  icon?: string
}

// Risk
export interface Risk {
  title: string
  description: string
}

// Monthly forecast
export interface MonthlyForecast {
  projectedIncome: number
  projectedExpenses: number
  projectedSavings: number
  projectedInvestments: number
  projectedGoalContributions: number
}

// Goal suggestion
export interface GoalSuggestion {
  goal: string
  description: string
}

// Main API Response
export interface AIInsightsResponse {
  success: boolean
  data: {
    summary: Summary
    recommendations: any[]
    budgetInsights: any[]
    spendingInsights: SpendingInsight[]
    goalInsights: GoalInsight[]
    investmentInsights: InvestmentInsight[]
    emergencyFundInsights: EmergencyFundInsight[]
    billAlerts: any[]
    savingsTips: SavingsTip[]
    achievements: Achievement[]
    risks: Risk[]
    monthlyForecast: MonthlyForecast
    investmentSuggestions: any[]
    goalSuggestions: GoalSuggestion[]
  }
}
