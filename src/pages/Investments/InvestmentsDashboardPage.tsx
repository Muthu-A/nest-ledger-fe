import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  ArrowRight,
  Wallet,
  BadgeIndianRupee,
  TrendingUp,
  CalendarPlus,
  Gem,
  Landmark,
  ChartCandlestick,
  PiggyBank,
  Shield,
  Coins,
  Bitcoin,
  Building2,
  HandCoins,
  CalendarDays,
} from "lucide-react";
import { useIncome } from "../../hooks/useIncome";
import ConfirmModal from "../../components/common/ConfirmModal";
import InvestmentSummaryCards from "../../components/investments/InvestmentSummaryCards";
import InvestmentAllocationChart from "../../components/investments/InvestmentAllocationChart";
import InvestmentTrendChart from "../../components/investments/InvestmentTrendChart";
import InvestmentForm, { normalizeInvestmentCategory } from "../../components/investments/InvestmentForm";
import InvestmentDetailsDrawer from "../../components/investments/InvestmentDetailsDrawer";
import InvestmentTable from "../../components/investments/InvestmentTable";
import ReminderCards from "../../components/investments/ReminderCards";
import { investmentService } from "../../services/investmentService";
import {
  useInvestmentAllocation,
  useInvestmentDashboard,
  useInvestmentHistory,
  useInvestmentTrend,
  useInvestments,
  useUpcomingInvestmentReminders,
} from "../../hooks/useInvestments";
import type { Investment } from "../../types/investment";
import "./investments.css";
import SummaryCardsGrid from "../../components/common/SummaryCardsGrid";
import DonutChart from "../../components/common/DonutChart";
import IncomeVsExpensesChart from "../../components/common/IncomeVsExpensesChart";
import DeleteConfirmModal from "../../components/common/DeleteConfirmModal";
import EmptyStateCard from "../../components/common/EmptyStateCard";
// import DatePicker from "react-datepicker";
// import { useMonth } from "../../context/MonthContext";
import DashboardSkeleton from "../Dashboard/DashboardSkeleton";

export const getInvestmentIcon = (category?: string): any => {
  const key = category?.toLowerCase().trim();

  switch (key) {
    case "gold":
      return {
        icon: Gem,
        color: "#F59E0B",
        bg: "#FEF3C7",
      };

    case "mutual funds":
    case "mutual fund":
      return {
        icon: Landmark,
        color: "#22C55E",
        bg: "#DCFCE7",
      };

    case "stocks":
    case "shares":
      return {
        icon: ChartCandlestick,
        color: "#2563EB",
        bg: "#DBEAFE",
      };

    case "fixed deposit":
    case "fd":
      return {
        icon: PiggyBank,
        color: "#8B5CF6",
        bg: "#EDE9FE",
      };

    case "ppf":
      return {
        icon: Shield,
        color: "#EC4899",
        bg: "#FCE7F3",
      };

    case "crypto":
      return {
        icon: Bitcoin,
        color: "#F97316",
        bg: "#FFEDD5",
      };

    case "real estate":
      return {
        icon: Building2,
        color: "#14B8A6",
        bg: "#CCFBF1",
      };

    case "bonds":
      return {
        icon: HandCoins,
        color: "#6366F1",
        bg: "#E0E7FF",
      };

    default:
      return {
        icon: Coins,
        color: "#6B7280",
        bg: "#F3F4F6",
      };
  }
};

export default function InvestmentsDashboardPage() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editInvestment, setEditInvestment] = useState<Investment | null>(null);
  const [selectedInvestmentId, setSelectedInvestmentId] = useState<string | null>(null);
  const [deleteInvestment, setDeleteInvestment] = useState<Investment | null>(
    null,
  );
  const [selectedInvestment, setSelectedInvestment] =
    useState<Investment | null>(null);
  // const { month: selectedMonth, setMonth: setSelectedMonth } = useMonth();
  const { backendIncome, loading: incomeLoading }: any = useIncome();
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const dashboardQuery = useInvestmentDashboard();
  const allocationQuery: any = useInvestmentAllocation();

  const trendQuery: any = useInvestmentTrend();
  const remindersQuery: any = useUpcomingInvestmentReminders();
  const recentQuery: any = useInvestments({ limit: 5 });
  const allInvestmentsQuery: any = useInvestments();
  const selectedInvestmentQuery: any = useInvestmentHistory(selectedInvestmentId ?? undefined);
  const selectedInvestmentHistory = selectedInvestmentQuery?.data?.investments ?? null;

  const handleOpenInvestmentForm = () => {
    if (incomeLoading) return;

    if (backendIncome?.incomes?.length === 0) {
      setActionError(
        "Please add income for this month before creating an investment.",
      );
      return;
    }

    setActionError(null);
    setFormOpen(true);
  };

  const recentInvestments = Array.isArray(recentQuery.data)
    ? recentQuery.data
    : recentQuery.data?.investments ?? [];

  const createInvestmentMutation = useMutation({
    mutationFn: (data: Partial<Investment>) =>
      investmentService.createInvestment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investments"] });
      queryClient.invalidateQueries({ queryKey: ["investments-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["investments-allocation"] });
      queryClient.invalidateQueries({ queryKey: ["investments-trend"] });
      queryClient.invalidateQueries({ queryKey: ["investments-reminders"] });
      setFormOpen(false);
    },
  });

  const updateInvestmentMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Investment> }) =>
      investmentService.updateInvestment(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investments"] });
      queryClient.invalidateQueries({ queryKey: ["investments-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["investments-allocation"] });
      queryClient.invalidateQueries({ queryKey: ["investments-trend"] });
      queryClient.invalidateQueries({ queryKey: ["investments-reminders"] });
      setEditInvestment(null);
      setFormOpen(false);
    },
  });

  const deleteInvestmentMutation = useMutation({
    mutationFn: (id: string) => investmentService.deleteInvestment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investments"] });
      queryClient.invalidateQueries({ queryKey: ["investments-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["investments-allocation"] });
      queryClient.invalidateQueries({ queryKey: ["investments-trend"] });
      queryClient.invalidateQueries({ queryKey: ["investments-reminders"] });
      setDeleteInvestment(null);
    },
  });

  const duplicateInvestmentMutation = useMutation({
    mutationFn: (id: string) => investmentService.duplicateInvestment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investments"] });
      queryClient.invalidateQueries({ queryKey: ["investments-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["investments-allocation"] });
      queryClient.invalidateQueries({ queryKey: ["investments-trend"] });
    },
  });

  const activateCategoryMutation = useMutation({
    mutationFn: (category: string) =>
      investmentService.activateCategory(category),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investments"] });
      queryClient.invalidateQueries({ queryKey: ["investments-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["investments-allocation"] });
      queryClient.invalidateQueries({ queryKey: ["investments-trend"] });
      queryClient.invalidateQueries({ queryKey: ["investments-reminders"] });
    },
  });

  const deactivateCategoryMutation = useMutation({
    mutationFn: (category: string) =>
      investmentService.deactivateCategory(category),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investments"] });
      queryClient.invalidateQueries({ queryKey: ["investments-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["investments-allocation"] });
      queryClient.invalidateQueries({ queryKey: ["investments-trend"] });
      queryClient.invalidateQueries({ queryKey: ["investments-reminders"] });
    },
  });

  const summary = dashboardQuery.data && {
    totalInvested: dashboardQuery.data.totalInvested,
    totalCurrentValue: dashboardQuery.data.currentPortfolioValue,
    gain: dashboardQuery.data.gain,
    gainPercentage: dashboardQuery.data.gainPercentage ?? 0,
    thisMonthGain: dashboardQuery.data.thisMonthGain,
    thisMonthGainPercentage: dashboardQuery.data.thisMonthGainPercentage,
    thisMonthInvestment: dashboardQuery.data.monthlyInvested,
    monthlyComparisonPercentage: dashboardQuery.data.monthlyComparisonPercentage,
  };

  const topReminders = remindersQuery?.data?.reminders ?? [];

  // Normalize allocation data for DonutChart and compute total allocation
  const allocationRaw = allocationQuery?.data?.allocation ?? [];
  const allocationDonutData = Array.isArray(allocationRaw)
    ? allocationRaw.map((a: any) => ({
        name: a.category || a.name || "Others",
        value: a.value ?? a.amount ?? 0,
        percentage: a.percentage ?? 0,
        amount: a.value ?? a.amount ?? 0,
        category: a.category,
      }))
    : [];

  const totalAllocation = allocationDonutData.reduce(
    (sum, it) => sum + (it.amount ?? 0),
    0,
  );

  const handleSubmitInvestment = (formData: any) => {
    const payload: Partial<Investment> = {
      investmentName: formData.investmentName,
      category: formData.category,
      amountInvested: Number(formData.amountInvested),
      currentValue: Number(formData.currentValue),
      platform: formData.platform,
      purchaseDate: formData.purchaseDate,
      frequency: formData.frequency,
      reminderEnabled: formData.reminderEnabled,
      reminderDate: formData.reminderDate,
      notes: formData.notes,
    };

    if (editInvestment) {
      return updateInvestmentMutation
        .mutateAsync({
          id: editInvestment._id,
          data: payload,
        })
        .then(() => undefined);
    }

    if (formData.actionMode === "existing") {
      const matchingInvestment = Array.isArray(allInvestmentsQuery.data)
        ? allInvestmentsQuery.data.find(
            (investment: any) =>
              normalizeInvestmentCategory(investment.category) ===
              normalizeInvestmentCategory(formData.category),
          )
        : (allInvestmentsQuery.data?.investments ?? []).find(
            (investment: any) =>
              normalizeInvestmentCategory(investment.category) ===
              normalizeInvestmentCategory(formData.category),
          );

      if (matchingInvestment?._id) {
        return updateInvestmentMutation
          .mutateAsync({
            id: matchingInvestment._id,
            data: payload,
          })
          .then(() => undefined);
      }
    }

    return createInvestmentMutation.mutateAsync(payload).then(() => undefined);
  };

  const handleDeleteInvestment = () => {
    if (deleteInvestment) {
      deleteInvestmentMutation.mutate(deleteInvestment._id);
      return;
    }
    setConfirmDeleteOpen(false)
  };

  const handleEdit = (investment: Investment) => {
    setEditInvestment(investment);
    setFormOpen(true);
  };

  const handleDelete = (investment: Investment) => {
    setDeleteInvestment(investment);
    setConfirmDeleteOpen(true);
  };

  const handleDuplicate = (investment: Investment) => {
    duplicateInvestmentMutation.mutate(investment._id);
  };

  const formatCurrency = (value: number) => {
    if (!value && value !== 0) return "—";
    return `₹${value.toLocaleString()}`;
  };

  const summaryData: any[] = [
    {
      icon: <Wallet size={22} />,
      label: "Total Invested",
      value: formatCurrency(summary?.totalInvested ?? 0),
      badge: "Overall",
      // compareText: "Vs Last Month",
      variant: "balance",
      // percentage: summary?.gainPercentage ?? 0,
      description: "Invested across all assets",
    },
    {
      icon: <CalendarPlus size={22} />,
      label: "This Month Invested",
      value: formatCurrency(summary?.thisMonthInvestment ?? 0),
      badge: "Monthly",
      compareText: "Vs Last Month",
      variant: "savings",
      percentage: summary?.monthlyComparisonPercentage ?? 0,
    },
    {
      icon: <BadgeIndianRupee size={22} />,
      label: "Current Value",
      value: formatCurrency(summary?.totalCurrentValue ?? 0),
      badge: "Monthly",
      compareText: "Vs Last Month",
      variant: "income",
      percentage: summary?.gainPercentage ?? 0,
    },
    {
      icon: <TrendingUp size={22} />,
      label: "Gain / Loss",
      value: formatCurrency(summary?.gain ?? 0),
      badge: "Monthly",
      compareText: "Vs Last Month",
      variant: "investment",
      percentage: summary?.gainPercentage ?? 0,
    },
  ];

  const isLoading =
    dashboardQuery.isLoading ||
    allocationQuery.isLoading ||
    trendQuery.isLoading ||
    remindersQuery.isLoading ||
    recentQuery.isLoading;

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="investments-page">
      <div className="page-title-row">
        <div>
          <p style={{ color: "var(--text)" }}>Investments</p>
          <h2 style={{ color: "var(--text)" }}>
            Track your portfolio, allocations, and upcoming reminders.
          </h2>
        </div>
        <div className="actions-row">
          {/* <div className="month-selector">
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
        </div> */}
          <button
            type="button"
            className="button primary"
            onClick={handleOpenInvestmentForm}
          >
            <Plus size={16} /> Add Investment
          </button>
        </div>
      </div>

      {actionError && (
        <div
          style={{
            margin: "18px 0",
            padding: "12px 16px",
            borderRadius: 12,
            background: "#fef2f2",
            color: "#b91c1c",
          }}
        >
          {actionError}
        </div>
      )}

      {/* Summary Cards Grid */}
      <SummaryCardsGrid summaryData={summaryData} />

      <div className="investment-panels-grid" style={{ marginTop: "-30px" }}>
        <DonutChart
          noDataTitle="No Investment Allocation"
          noDataDescription="You haven't made any investments yet."
          data={allocationDonutData}
          totalExpenses={totalAllocation}
          title="Investment Allocation"
        />
        <IncomeVsExpensesChart
          variant="investment"
          data={trendQuery?.data?.trend ?? []}
          title="Monthly Investment Trend"
          selectedYear={"2026"}
          onYearChange={() => {}}
        />
      </div>

      <div className="investment-panels-grid secondary-panels-grid">
        <section className="panel my-investments-panel">
          <div className="panel-header panel-header-subtitle">
            <div>
              <h3>My Investments</h3>
              <p>Portfolio overview by category</p>
            </div>
          </div>
          <div className="my-investments-list">
            {recentInvestments.length === 0 ? (
             <EmptyStateCard showButton={false} variant="transactions" title="No Investments Found" description="You haven't made any investments yet." />
            ) : (
              recentInvestments.map((item: any) => {
                const gainPercentage =
                  item?.amountInvested > 0
                    ? (
                        ((item?.currentValue - item?.amountInvested) /
                          item?.amountInvested) *
                        100
                      )?.toFixed(1)
                    : "0.0";
                const {
                  icon: Icon,
                  color,
                  bg,
                } = getInvestmentIcon(item.category);

                return (
                  <div key={item.id} className="investment-card-row">
                    <div className="investment-left">
                      <div
                        className="investment-icon"
                        style={{ background: bg }}
                      >
                        <Icon size={20} color={color} />
                      </div>

                      <div>
                        <div className="investment-name">
                          {item?.category?.replace(/\b\w/g, (c) =>
                            c.toUpperCase(),
                          )}
                        </div>

                        <div className="investment-transactions">
                          {item?.transactions} Transactions
                        </div>
                      </div>
                    </div>

                    <div className="investment-value-block">
                      <div className="investment-value">
                        ₹{item?.amountInvested?.toLocaleString()}
                      </div>

                      <span>Invested</span>
                    </div>

                    <div className="investment-value-block">
                      <div className="investment-value">
                        ₹{item?.currentValue?.toLocaleString()}
                      </div>

                      <span>Current Value</span>
                    </div>

                    <div className="investment-return positive">
                      +{gainPercentage}%
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="panel reminders-panel">
          <div className="panel-header panel-header-subtitle">
            <div>
              <h3>Upcoming Investment Reminders</h3>
              <p>Stay on top of your next contributions.</p>
            </div>
          </div>
          <ReminderCards reminders={topReminders} />
        </section>
      </div>

      <section className="panel recent-table-panel">
        <div className="panel-header panel-header-with-actions">
          <h3>Recent Investments</h3>
        </div>
        <InvestmentTable
          investments={recentInvestments}
          onView={(investment) => {
            setSelectedInvestment(investment);
            setSelectedInvestmentId(investment._id ?? null)
          }}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onDuplicate={handleDuplicate}
          onDeactivate={(investment) => {
            if (investment?.category) {
              deactivateCategoryMutation.mutate(investment.category)
            }
          }}
          onActivate={(investment) => {
            if (investment?.category) {
              activateCategoryMutation.mutate(investment.category)
            }
          }}
        />
      </section>

      <section className="investment-cta-panel">
        {/* Background SVG */}
        <svg
          className="investment-cta-bg"
          viewBox="0 0 1200 220"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="bgGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F4FFF8" />
              <stop offset="100%" stopColor="#E8FFF1" />
            </linearGradient>

            <linearGradient id="waveGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#D8FAE7" />
              <stop offset="100%" stopColor="#BDF4D7" />
            </linearGradient>
          </defs>

          <rect width="1200" height="220" rx="24" fill="url(#bgGradient)" />

          <path
            d="
      M0 170
      C180 120 340 200 520 170
      C720 135 910 210 1200 145
      L1200 220
      L0 220
      Z"
            fill="url(#waveGradient)"
            opacity=".9"
          />
        </svg>

        {/* Left */}
        <div className="cta-left">
          <div className="cta-icon-circle">
            {/* Lightbulb */}
            <svg
              width="42"
              height="42"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#16A34A"
              strokeWidth="2"
            >
              <path d="M9 18h6" />
              <path d="M10 22h4" />
              <path d="M12 2a7 7 0 0 0-4 12c1 1 2 2 2 4h4c0-2 1-3 2-4A7 7 0 0 0 12 2z" />
              <path d="M12 6v2" />
            </svg>
          </div>

          <div>
            <h3>Consistent investments today, secure tomorrow.</h3>

            <p>Keep investing regularly to achieve your financial goals.</p>
          </div>
        </div>

        {/* Right Illustration */}
        <div className="cta-growth">
          <svg width="120" height="90" viewBox="0 0 120 90" fill="none">
            <defs>
              <linearGradient id="greenBars" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4ADE80" />
                <stop offset="100%" stopColor="#16A34A" />
              </linearGradient>
            </defs>

            {/* Bars */}
            <rect
              x="18"
              y="58"
              width="10"
              height="18"
              rx="2"
              fill="url(#greenBars)"
            />
            <rect
              x="36"
              y="48"
              width="10"
              height="28"
              rx="2"
              fill="url(#greenBars)"
            />
            <rect
              x="54"
              y="34"
              width="10"
              height="42"
              rx="2"
              fill="url(#greenBars)"
            />
            <rect
              x="72"
              y="22"
              width="10"
              height="54"
              rx="2"
              fill="url(#greenBars)"
            />

            {/* Arrow */}
            <path
              d="M18 55L43 44L61 31L82 14"
              stroke="#22C55E"
              strokeWidth="5"
              strokeLinecap="round"
            />

            <path
              d="M75 13H92V30"
              stroke="#22C55E"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Decorative */}
            <circle cx="105" cy="20" r="6" fill="#BBF7D0" opacity=".8" />
            <circle cx="100" cy="52" r="4" fill="#DCFCE7" />
          </svg>
        </div>
      </section>

      <InvestmentForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditInvestment(null);
        }}
        onSubmit={handleSubmitInvestment}
        initialValues={editInvestment ?? undefined}
        existingInvestments={Array.isArray(allInvestmentsQuery.data)
          ? allInvestmentsQuery.data
          : allInvestmentsQuery.data?.investments ?? []}
      />

      {confirmDeleteOpen && (
        <DeleteConfirmModal
          title="Delete investment"
          description={deleteInvestment?.investmentName}
          onClose={() => setConfirmDeleteOpen(false)}
          handleSubmit={() => handleDeleteInvestment()}
        />
      )}

      <InvestmentDetailsDrawer
        open={Boolean(selectedInvestmentId)}
        loading={selectedInvestmentQuery.isLoading}
        onClose={() => setSelectedInvestmentId(null)}
        investment={selectedInvestment}
        history={selectedInvestmentHistory}
      />
    </div>
  );
}
