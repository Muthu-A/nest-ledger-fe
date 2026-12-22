import { useEffect, useMemo, useState } from "react";
import { useMonth } from "../../context/MonthContext";
import { getBusinessPeriod } from "../../utils/reportingPeriod";
import type {
  DashboardSummary,
  RecentTransaction,
} from "../../types/dashboard";
import { useDashboardSummary } from "../../hooks/useDashboardSummary";
import { useRecentTransactions } from "../../hooks/useRecentTransactions";
import { useCategories } from "../../hooks/useCategories";
import useMonthlyExpenses from "../../hooks/useMonthlyExpenses";
import DashboardSkeleton from "./DashboardSkeleton";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  CalendarDays,
  CreditCard,
  DollarSign,
  PiggyBank,
  ShieldCheck,
} from "lucide-react";
import SummaryCardsGrid from "../../components/common/SummaryCardsGrid";
import DonutChart from "../../components/common/DonutChart";
import IncomeVsExpensesChart from "../../components/common/IncomeVsExpensesChart";
import GoalsProgressComponent from "../../components/common/GoalsProgressComponent";
import UpcomingBillsComponent from "../../components/common/UpcomingBillsComponent";
import RecentTransactionsComponent from "../../components/common/RecentTransactionsComponent";
import BudgetOverviewComponent from "../../components/common/BudgetOverviewComponent";
import QuickActionsComponent from "../../components/common/QuickActionsComponent";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useBills } from "../../hooks/useBills";

const defaultSummary: DashboardSummary = {
  month: "",
  income: 0,
  expense: 0,
  savings: 0,
  balance: 0,
  breakdown: [],
  changes: undefined,
};

interface SummaryData {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  badge: string;
  compareText: string;
  variant: "income" | "expense" | "savings" | "balance" | "rate";
  percentage:number
}

export default function DashboardPage() {
  const { t } = useTranslation();
  const [monthlySummary, setMonthlySummary] = useState<DashboardSummary[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<
    RecentTransaction[]
  >([]);
  const navigate = useNavigate();
  const { month: selectedMonth, setMonth: setSelectedMonth } = useMonth();
  const [selectedYear, setSelectedYear] = useState<string>(
    getBusinessPeriod().year,
  );

  function normalizeToYYYYMM(raw?: string) {
    if (!raw) return "";
    const isoMatch = raw.match(/^(\d{4}-\d{2})/);
    if (isoMatch) return isoMatch[1];

    const tryParse = (s: string) => {
      const d = new Date(s);
      if (!isNaN(d.getTime())) return d;
      const d2 = new Date("1 " + s);
      if (!isNaN(d2.getTime())) return d2;
      return null;
    };

    const d = tryParse(raw);
    if (d) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      return `${y}-${m}`;
    }

    return raw;
  }

  const summaryQuery = useDashboardSummary(selectedMonth);
  const recentQuery = useRecentTransactions(selectedMonth);
  const categoriesQuery = useCategories();
  const monthlyExpensesQuery = useMonthlyExpenses(selectedYear);
  const billsQuery:any = useBills();
  const bills: any = useMemo(() => billsQuery?.data ?? [], [billsQuery.data]);

  const isLoading = summaryQuery.isLoading || categoriesQuery.isLoading;

  useEffect(() => {
    const summary = summaryQuery.data;
    if (!summary) return;

    let processed: any[] = [];

    if (summary && Array.isArray((summary as any).monthlySummary)) {
      processed = ((summary as any).monthlySummary || []).map((item: any) => ({
        ...item,
        yyyymm: normalizeToYYYYMM(item.month),
      }));
    } else if (Array.isArray(summary)) {
      processed = (summary as any).map((item: any) => ({
        ...item,
        yyyymm: normalizeToYYYYMM(item.month),
      }));
    } else if ((summary as any).month) {
      processed = [
        {
          ...(summary as any),
          yyyymm: normalizeToYYYYMM((summary as any).month),
        },
      ];
    }

    setMonthlySummary(processed);

    const initialMonth = processed[0]?.yyyymm;
    if (initialMonth && !selectedMonth) setSelectedMonth(initialMonth);
  }, [summaryQuery.data, selectedMonth, setSelectedMonth]);

  useEffect(() => {
    const resp = recentQuery.data;
    if (!resp) return;
    setRecentTransactions(
      (resp as any).recentTransactions || (resp as any) || [],
    );
  }, [recentQuery.data]);

  const currentMonthData = useMemo(
    () =>
      monthlySummary.find((item: any) => item.yyyymm === selectedMonth) ??
      monthlySummary[0] ??
      defaultSummary,
    [monthlySummary, selectedMonth],
  );

  const chartData =
    monthlyExpensesQuery.data &&
    Array.isArray((monthlyExpensesQuery.data as any).monthlyExpenses)
      ? (monthlyExpensesQuery.data as any).monthlyExpenses.map((item: any) => ({
          month: item.month,
          income: item.income || 0,
          expenses: item.expenses,
          savings: item.savings,
        }))
      : monthlySummary.map((item: any) => ({
          month: item.month,
          income: item.income || 0,
          expenses: item.expenses,
          savings: item.savings,
        }));

  const expenseBreakdownData =
    currentMonthData.breakdown?.map((item: any) => ({
      name: item.label,
      value: item.amount,
      percentage: item.percent,
      amount: item.amount,
    })) || [];

  // Mock data for components - replace with real data from API

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const formatCurrency = (value: number) => {
    if (!value && value !== 0) return "—";
    return `₹${value.toLocaleString()}`;
  };

  const summaryData: SummaryData[] = [
    {
      icon: <ShieldCheck size={22} />,
      label: t("dashboard.totalBalance"),
      value: formatCurrency(currentMonthData.balance),
      badge: t("dashboard.overall"),
      compareText: t("dashboard.vsLastMonth"),
      variant: "balance",
      percentage: currentMonthData.changes?.["balance"] || 0,
    },
    {
      icon: <DollarSign size={22} />,
      label: t("dashboard.totalIncome"),
      value: formatCurrency(currentMonthData.income),
      badge: t("dashboard.monthly"),
      compareText: t("dashboard.vsLastMonth"),
      variant: "income",
      percentage: currentMonthData.changes?.["income"] || 0,
    },
    {
      icon: <CreditCard size={22} />,
      label: t("dashboard.totalExpenses"),
      value: formatCurrency(currentMonthData.expense),
      badge: t("dashboard.monthly"),
      compareText: t("dashboard.vsLastMonth"),
      variant: "expense",
      percentage: currentMonthData.changes?.["expense"] || 0,
    },
    {
      icon: <CreditCard size={22} />,
      label: "Investments",
      value: formatCurrency(currentMonthData.investment),
      badge: t("dashboard.monthly"),
      compareText: t("dashboard.vsLastMonth"),
      variant: "income",
      percentage: currentMonthData.changes?.["investment"] || 0,
    },
    {
      icon: <PiggyBank size={22} />,
      label: t("dashboard.totalSavings"),
      value: formatCurrency(currentMonthData.savings),
      badge: t("dashboard.monthly"),
      compareText: t("dashboard.vsLastMonth"),
      variant: "savings",
      percentage: currentMonthData.changes?.["savings"] || 0,
    },
  ];

  return (
    <section className="page dashboard-page">
      <div className="page-header">
        <div>
          <p style={{ color: "var(--text)" }} className="eyebrow">
            {t("navigation.dashboard")}
          </p>
          <h1 style={{ color: "var(--text)" }}>{t("dashboard.monthlySummary")}</h1>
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

      {/* Summary Cards Grid */}
      <SummaryCardsGrid
        summaryData={summaryData}
        changes={currentMonthData.changes || {}}
        isLoading={isLoading}
      />

      {/* Charts Section */}
      <div className="dashboard-panels" style={{marginTop:'-30px'}}>
        <IncomeVsExpensesChart
          data={chartData}
          title={t("dashboard.incomeVsExpenses")}
          selectedYear={selectedYear}
          onYearChange={(y) => setSelectedYear(y)}
          isLoading={isLoading}
        />

        <DonutChart
          data={expenseBreakdownData}
          totalExpenses={currentMonthData.expense}
          title={t("dashboard.expenseBreakdown")}
          isLoading={isLoading}
        />
      </div>

      {/* Budget & Goals Section */}
      <div className="dashboard-panels">
        <BudgetOverviewComponent
          isLoading={isLoading}
          selectedMonth={selectedMonth}
        />

        <GoalsProgressComponent />
      </div>

      {/* Bills & Transactions Section */}
      <div className="dashboard-panels">
        <UpcomingBillsComponent
          bills={bills}
          isLoading={isLoading}
        />

        <QuickActionsComponent
          onAddIncome={() => navigate("/income")}
          onAddExpense={() => navigate("/expenses")}
          onAddGoal={() => navigate("/goals")}
          onAddBill={() => navigate("/bills")}
        />
      </div>

      {/* Insights & Actions Section */}
      <div>
        {/* <SpendingInsightsComponent
          isLoading={isLoading}
          selectedMonth={selectedMonth}
        /> */}

        <RecentTransactionsComponent
          transactions={recentTransactions.map((t: any) => ({
            id: t.id,
            description: t.description,
            category: t.category,
            amount: t.amount,
            date: t.date,
            type: t.type || "expense",
          }))}
          limit={10}
          isLoading={isLoading}
        />
      </div>
    </section>
  );
}
