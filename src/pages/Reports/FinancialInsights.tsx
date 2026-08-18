import {
  PiggyBank,
  TrendingUp,
  TrendingDown,
  Wallet,
  CalendarDays,
} from "lucide-react";
import { useTranslation } from "react-i18next";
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
  const { t } = useTranslation();

  return (
    <section className="income-expense-panel">
      <div className="section-header">
        <h3 style={{ color: "var(--ink)" }}>{t("reports.financialInsights")}</h3>
      </div>
      <div className="insights-scroll">
        <div className="insights-list">
          <div className="insight-card">
            <div className="insight-icon green">
              <PiggyBank size={22} />
            </div>

            <div className="insight-content">
              <h4 style={{ color: "var(--ink)" }}>{t("reports.averageMonthlyIncome")}</h4>
              <p className="insight-value" style={{ color: "var(--ink)" }}>{formatCurrency(averageIncome)}</p>
              <span style={{ color: "var(--ink)" }}>{t("reports.incomeEarnedPerMonth")}</span>
            </div>
          </div>

          <div className="insight-card">
            <div className="insight-icon red">
              <TrendingDown size={22} />
            </div>

            <div className="insight-content">
              <h4 style={{ color: "var(--ink)" }}>{t("reports.averageMonthlyExpense")}</h4>
              <p className="insight-value" style={{ color: "var(--ink)" }}>{formatCurrency(averageExpense)}</p>
              <span style={{ color: "var(--ink)" }}>{t("reports.averageSpendingEveryMonth")}</span>
            </div>
          </div>

          <div className="insight-card">
            <div className="insight-icon orange">
              <Wallet size={22} />
            </div>

            <div className="insight-content">
              <h4 style={{ color: "var(--ink)" }}>{t("reports.highestExpenseMonth")}</h4>

              <p className="insight-value" style={{ color: "var(--ink)" }}>
                {highestExpenseMonth.month || "-"}
              </p>

              <span style={{ color: "var(--ink)" }}>
                {highestExpenseMonth.month
                  ? formatCurrency(highestExpenseMonth.expense)
                  : t("reports.noExpenseData")}
              </span>
            </div>
          </div>

          <div className="insight-card">
            <div className="insight-icon purple">
              <TrendingUp size={22} />
            </div>

            <div className="insight-content">
              <h4 style={{ color: "var(--ink)" }}>{t("reports.bestSavingsMonth")}</h4>

              <p className="insight-value" style={{ color: "var(--ink)" }}>
                {highestSavingsMonth.month || "-"}
              </p>

              <span style={{ color: "var(--ink)" }}>
                {highestSavingsMonth.month
                  ? formatCurrency(highestSavingsMonth.savings)
                  : t("reports.noSavingsData")}
              </span>
            </div>
          </div>

          <div className="insight-card">
            <div className="insight-icon blue">
              <CalendarDays size={22} />
            </div>

            <div className="insight-content">
              <h4 style={{ color: "var(--ink)" }}>{t("reports.analysisPeriod")}</h4>

              <p className="insight-value" style={{ color: "var(--ink)" }}>
                {t("reports.monthsCount", { count: monthsCount })}
              </p>

              <span style={{ color: "var(--ink)" }}>{t("reports.financialDataAnalyzed")}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
