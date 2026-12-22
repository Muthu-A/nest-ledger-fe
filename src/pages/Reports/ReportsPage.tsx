import {
  CalendarDays,
  CreditCard,
  DollarSign,
  PiggyBank,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useReports } from "../../hooks/useReports";
import type { Report } from "../../types/report";
import type { RecentTransaction } from "../../types/dashboard";
import { useRecentTransactions } from "../../hooks/useRecentTransactions";
import SummaryCardsGrid from "../../components/common/SummaryCardsGrid";
import { useDashboardSummary } from "../../hooks/useDashboardSummary";
import { useMonth } from "../../context/MonthContext";
import DatePicker from "react-datepicker";
import IncomeVsExpensesChart from "../../components/common/IncomeVsExpensesChart";
import FinancialInsights from "./FinancialInsights";
import BudgetOverviewComponent from "../../components/common/BudgetOverviewComponent";
import RecentTransactionsComponent from "../../components/common/RecentTransactionsComponent";
import GoalsOverviewChart from "../Goals/GoalsOverviewChart";
import type { Goal } from "../Goals/Card";
import { goalService } from "../../services/goalService";
import { useQuery } from "@tanstack/react-query";
import DashboardSkeleton from "../Dashboard/DashboardSkeleton";
import { useTranslation } from "react-i18next";
import { getBusinessPeriod } from "../../utils/reportingPeriod";

export default function ReportsPage() {
  const { t } = useTranslation();
  const { month: selectedMonth, setMonth: setSelectedMonth } = useMonth();
  const reports = useReports(selectedMonth);
  const [loading, setLoading] = useState(true);
  const recentQuery = useRecentTransactions();
  const [selectedYear, setSelectedYear] = useState<string>(
    getBusinessPeriod().year,
  );

  const { data: goalsResp }: any = useQuery({
    queryKey: ["goals"],
    queryFn: () => goalService.getAllGoals(),
  });

  // normalize response shape
  const respData = (goalsResp && (goalsResp.data ?? goalsResp)) || [];

  // map API response to local Goal interface
  const mappedGoals = respData.map((g: any) => ({
    id: g.goalId,
    goalId: g.goalId,
    goalName: g.goalName,
    category: g.category,
    targetAmount: g.targetAmount,
    currentAmount: g.currentAmount,
    targetDate: g.targetDate,
    status: g.status,
    progress: g.progress,
    remainingAmount: g.remainingAmount,
  })) as Goal[];

  const goals = mappedGoals;
  const { data: dashboardSummary }: any = useDashboardSummary(selectedMonth);

  const [recentTransactions, setRecentTransactions] = useState<
    RecentTransaction[]
  >([]);

  useEffect(() => {
    if (recentQuery.isLoading) return;
    setRecentTransactions(
      (recentQuery.data as any)?.recentTransactions ||
        (recentQuery.data as any) ||
        [],
    );
    setLoading(false);
  }, [recentQuery.data, recentQuery.isLoading]);

  const totals = useMemo(
    () => ({
      income: reports.reduce((sum, item) => sum + item.income, 0),
      expense: reports.reduce((sum, item) => sum + item.expense, 0),
      savings: reports.reduce((sum, item) => sum + item.savings, 0),
    }),
    [reports],
  );

  const formatCurrency = (value: number) => {
    if (!value && value !== 0) return "—";
    return `₹${value.toLocaleString()}`;
  };

  const summaryData: any[] = [
    {
      icon: <ShieldCheck size={22} />,
      label: t("reports.totalIncome"),
      value: formatCurrency(dashboardSummary?.monthlySummary?.[0]?.income),
      badge: t("dashboard.overall"),
      variant: "balance",
      percentage:
        dashboardSummary?.monthlySummary?.[0].changes?.["income"] || 0,
      compareText: t("reports.vsLastMonth"),
    },
    {
      icon: <DollarSign size={22} />,
      label: t("reports.totalExpense"),
      value: formatCurrency(dashboardSummary?.monthlySummary?.[0]?.expense),
      badge: t("dashboard.monthly"),
      variant: "expense",
      type: "expense",
      percentage:
        dashboardSummary?.monthlySummary?.[0].changes?.["expense"] || 0,
      compareText: t("reports.vsLastMonth"),
    },
    {
      icon: <CreditCard size={22} />,
      label: t("reports.totalSavings"),
      value: formatCurrency(dashboardSummary?.monthlySummary?.[0]?.savings),
      badge: t("dashboard.monthly"),
      comparison: t("reports.vsLastMonth"),
      variant: "income",
      type: "savings",
      percentage:
        dashboardSummary?.monthlySummary?.[0].changes?.["savings"] || 0,
      compareText: t("reports.vsLastMonth"),
    },
    {
      icon: <PiggyBank size={22} />,
      label: t("reports.totalBalance"),
      value: formatCurrency(
        dashboardSummary?.monthlySummary?.[0]?.income -
          dashboardSummary?.monthlySummary?.[0]?.expense,
      ),
      badge: t("dashboard.monthly"),
      comparison: t("reports.vsLastMonth"),
      variant: "savings",
      percentage:
        dashboardSummary?.monthlySummary?.[0].changes?.["balance"] || 0,
      compareText: t("reports.vsLastMonth"),
    },
  ];

  const chartData =
    dashboardSummary?.monthlyExpenses &&
    Array.isArray(dashboardSummary?.monthlyExpenses as any)
      ? (dashboardSummary?.monthlyExpenses as any).map((item: any) => ({
          month: item.month,
          income: item.income || 0,
          expenses: item.expenses,
          savings: item.income - item.expenses,
        }))
      : [];

  const monthsCount = reports.length;
  const averageIncome = monthsCount ? totals.income / monthsCount : 0;
  const averageExpense = monthsCount ? totals.expense / monthsCount : 0;
  const highestExpenseMonth = reports.reduce(
    (best, item) => (item.expense > best.expense ? item : best),
    { month: "", income: 0, expense: 0, savings: 0 } as Report,
  );
  const highestSavingsMonth = reports.reduce(
    (best, item) => (item.savings > best.savings ? item : best),
    { month: "", income: 0, expense: 0, savings: 0 } as Report,
  );

  const overviewData = goals.map((goal) => ({
    name: goal.goalName,
    target: goal.targetAmount,
    saved: goal.currentAmount,
    remaining: Math.max(goal.targetAmount - goal.currentAmount, 0),
  }));

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <section className="page reports-page">
      <div className="page-header">
        <div>
          <p className="eyebrow" style={{ color: "var(--ink)" }}>
            {t("reports.financialReports")}
          </p>
          <h1 className="page-description" style={{ color: "var(--ink)" }}>
            {t("reports.financialReportsDescription")}
          </h1>
        </div>
        <div className="month-selector">
          <div className="month-picker-wrapper">
            <CalendarDays className="month-picker-icon" size={18} />
            <DatePicker
              selected={
                selectedMonth ? new Date(`${selectedMonth}-01`) : new Date()
              }
              onChange={(date) => {
                if (!date) return;
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, "0");
                setSelectedMonth(`${year}-${month}`);
              }}
              showMonthYearPicker
              dateFormat="MMMM yyyy"
              className="month-picker"
            />
          </div>
        </div>
      </div>

      <div className="summary-grid">
        <SummaryCardsGrid summaryData={summaryData} />
      </div>

      <div className="dashboard-panels" style={{ marginTop: "-40px" }}>
        <FinancialInsights
          monthsCount={monthsCount}
          averageIncome={averageIncome}
          averageExpense={averageExpense}
          highestExpenseMonth={highestExpenseMonth}
          highestSavingsMonth={highestSavingsMonth}
          formatCurrency={formatCurrency}
        />

        <IncomeVsExpensesChart
          data={chartData}
          title={t("reports.incomeVsExpenses")}
          selectedYear={selectedYear}
          onYearChange={(y) => setSelectedYear(y)}
        />
      </div>

      <div className="dashboard-panels">
        <BudgetOverviewComponent selectedMonth={selectedMonth} />

        <RecentTransactionsComponent
          height="480px"
          transactions={recentTransactions.map((t: any) => ({
            id: t.id,
            description: t.description,
            category: t.category,
            amount: t.amount,
            date: t.date,
            type: t.type || "expense",
          }))}
          limit={10}
        />
      </div>

      <div className="dashboard-panels" style={{ marginTop: "20px" }}>
        <GoalsOverviewChart data={overviewData} />

        <div
          className="report-panel-table"
          style={{
            marginTop: "-20px",
            height: "410px",
            maxHeight: "410px",
            minHeight: "410px",
          }}
        >
          <h2 style={{ color: "var(--text)" }}>{t("reports.monthlyHistory")}</h2>
          <div className="report-table-wrapper">
            <table className="report-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Income</th>
                  <th>Expense</th>
                  <th>Savings</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report: Report) => (
                  <tr key={report.month}>
                    <td>{report.month}</td>
                    <td style={{ color: "#16a34a" }}>
                      {formatCurrency(report.income)}
                    </td>
                    <td style={{ color: "#dc2626" }}>
                      {formatCurrency(report.expense)}
                    </td>
                    <td style={{ color: "#28e3e7" }}>
                      {formatCurrency(report.savings)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
