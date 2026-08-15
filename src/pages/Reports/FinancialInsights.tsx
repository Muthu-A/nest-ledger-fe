import {
  PiggyBank,
  TrendingUp,
  TrendingDown,
  Wallet,
  CalendarDays,
} from "lucide-react";
import "./reports.css";

interface FinancialInsightsProps {
  monthsCount: number;
  averageIncome: number;
  averageExpense: number;
  highestExpenseMonth: {
    month: string;
    expense: number;
  };
  highestSavingsMonth: {
    month: string;
    savings: number;
  };
  formatCurrency: (amount: number) => string;
}

export default function FinancialInsights({
  monthsCount,
  averageIncome,
  averageExpense,
  highestExpenseMonth,
  highestSavingsMonth,
  formatCurrency,
}: FinancialInsightsProps) {
  return (
    <section className="income-expense-panel">
      <div className="section-header">
        <h3 style={{ color: "var(--ink)" }}>💡 Financial Insights</h3>
      </div>
      <div className="insights-scroll">
        <div className="insights-list" >
          <div className="insight-card">
            <div className="insight-icon green">
              <PiggyBank size={22} />
            </div>

            <div className="insight-content">
              <h4 style={{ color: "var(--ink)" }}>Average Monthly Income</h4>
              <p className="insight-value" style={{ color: "var(--ink)" }}>{formatCurrency(averageIncome)}</p>
              <span style={{ color: "var(--ink)" }}>Income earned per month</span>
            </div>
          </div>

          <div className="insight-card">
            <div className="insight-icon red">
              <TrendingDown size={22} />
            </div>

            <div className="insight-content">
              <h4 style={{ color: "var(--ink)" }}>Average Monthly Expense</h4>
              <p className="insight-value" style={{ color: "var(--ink)" }}>{formatCurrency(averageExpense)}</p>
              <span style={{ color: "var(--ink)" }}>Average spending every month</span>
            </div>
          </div>

          <div className="insight-card">
            <div className="insight-icon orange">
              <Wallet size={22} />
            </div>

            <div className="insight-content">
              <h4 style={{ color: "var(--ink)" }}>Highest Expense Month</h4>

              <p className="insight-value" style={{ color: "var(--ink)" }}>
                {highestExpenseMonth.month || "-"}
              </p>

              <span style={{ color: "var(--ink)" }}>
                {highestExpenseMonth.month
                  ? formatCurrency(highestExpenseMonth.expense)
                  : "No expense data"}
              </span>
            </div>
          </div>

          <div className="insight-card">
            <div className="insight-icon purple">
              <TrendingUp size={22} />
            </div>

            <div className="insight-content">
              <h4 style={{ color: "var(--ink)" }}>Best Savings Month</h4>

              <p className="insight-value" style={{ color: "var(--ink)" }}>
                {highestSavingsMonth.month || "-"}
              </p>

              <span style={{ color: "var(--ink)" }}>
                {highestSavingsMonth.month
                  ? formatCurrency(highestSavingsMonth.savings)
                  : "No savings data"}
              </span>
            </div>
          </div>

          <div className="insight-card">
            <div className="insight-icon blue">
              <CalendarDays size={22} />
            </div>

            <div className="insight-content">
              <h4 style={{ color: "var(--ink)" }}>Analysis Period</h4>

              <p className="insight-value" style={{ color: "var(--ink)" }}>{monthsCount} Months</p>

              <span style={{ color: "var(--ink)" }}>Financial data analyzed</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
