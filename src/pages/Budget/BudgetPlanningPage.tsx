import {
  Wallet,
  PiggyBank,
  TrendingDown,
  TrendingUp,
  Pencil,
  Trash2,
  Home,
  Utensils,
  Car,
  Zap,
  Heart,
  Film,
  ShoppingBag,
  GraduationCap,
  Plane,
  Gift,
  Circle,
  CalendarDays,
} from "lucide-react";
import "./budget.css";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import CreateBudgetModal from "./CreateBudgetModal";
import Button from "../../components/common/Button";
// import SmartFinancialPlanner from "../SmartPlanner/SmartFinancialPlanner";
import { budgetService } from "../../services/budgetService";
import { useIncome } from "../../hooks/useIncome";
import { useMonth } from "../../context/MonthContext";
import Modal from "../../components/common/Modal";
import SummaryCardsGrid from "../../components/common/SummaryCardsGrid";
import BudgetOverview from "./BudgetOverview";
import DonutChart from "../../components/common/DonutChart";
import DatePicker from "react-datepicker";
import EmptyStateCard from "../../components/common/EmptyStateCard";
import DashboardSkeleton from "../Dashboard/DashboardSkeleton";

interface Budget {
  budgetId: string;
  category: string;
  budget: number;
  spent: number;
  remaining: number;
  progress: number;
}

export const getCategoryIcon = (category: string) => {
  switch (category.toLowerCase()) {
    case "home":
      return <Home size={18} />;

    case "food":
      return <Utensils size={18} />;

    case "transport":
      return <Car size={18} />;

    case "utilities":
      return <Zap size={18} />;

    case "health":
      return <Heart size={18} />;

    case "entertainment":
      return <Film size={18} />;

    case "shopping":
      return <ShoppingBag size={18} />;

    case "education":
      return <GraduationCap size={18} />;

    case "travel":
      return <Plane size={18} />;

    case "gifts":
      return <Gift size={18} />;

    case "savings":
      return <PiggyBank size={18} />;

    default:
      return <Circle size={18} />;
  }
};

const getBudgetStatus = (progress: number) => {
  if (progress > 100) {
    return {
      text: "Over Budget",
      color: "#dc2626",
      bg: "#fee2e2",
    };
  }

  if (progress >= 96) {
    return {
      text: "At Limit",
      color: "#ef4444",
      bg: "#fef2f2",
    };
  }

  if (progress >= 81) {
    return {
      text: "Near Limit",
      color: "#f59e0b",
      bg: "#fff7ed",
    };
  }

  if (progress >= 51) {
    return {
      text: "Healthy",
      color: "#0ea5e9",
      bg: "#ecfeff",
    };
  }

  return {
    text: "On Track",
    color: "#16a34a",
    bg: "#ecfdf5",
  };
};

export default function BudgetPlanningPage() {
  const { t } = useTranslation();
  const { month: selectedMonth, setMonth: setSelectedMonth } = useMonth();
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isSavingBudget, setIsSavingBudget] = useState(false);
  const [isDeletingBudgetId, setIsDeletingBudgetId] = useState<string | null>(null);
  const { backendIncome, loading: incomeLoading }: any = useIncome();
  const [actionError, setActionError] = useState<string | null>(null);
  // derive budgets and summary from queries

  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { month: currentMonth } = useMonth();

  const queryClient = useQueryClient();

  const handleOpenBudgetModal = () => {
    if (incomeLoading) return;

    if (backendIncome?.incomes?.length === 0) {
      setActionError(
        "Please add income for this month before creating a budget.",
      );
      return;
    }

    setActionError(null);
    setShowBudgetModal(true);
  };

  useEffect(() => {
    if (backendIncome?.incomes?.length > 0) {
      setActionError(null);
    }
  }, [backendIncome?.incomes?.length]);

  const { data: budgetsResp, isLoading: budgetsLoading } = useQuery({
    queryKey: ["budgets", currentMonth],
    queryFn: () => budgetService.getBudgetList(currentMonth),
  });

  const { data: summaryResp, isLoading: summaryLoading } = useQuery({
    queryKey: ["budgetSummary", currentMonth],
    queryFn: () => budgetService.getBudgetSummary(currentMonth),
  });

  const budgetsData = (budgetsResp && (budgetsResp.data ?? budgetsResp)) || [];
  const summaryData =
    (summaryResp && (summaryResp.data ?? summaryResp)) || null;

  const budgets: any = budgetsData;
  const summary: any = summaryData || {
    monthlyIncome: 0,
    totalBudget: 0,
    totalSpent: 0,
    remainingBudget: 0,
    budgetUtilizationPercentage: 0,
  };

  const totalBudget = summary.totalBudget || 0;
  const totalSpent = summary.totalSpent || 0;

  // Budget Used %
  const budgetUsedPercentage =
    totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  // Remaining Budget %
  const remainingBudgetPercentage =
    totalBudget > 0 ? ((totalBudget - totalSpent) / totalBudget) * 100 : 0;

  // don't set state during render; use derived loading for initial skeleton

  const handleCreateBudget = async (data: any) => {
    setIsSavingBudget(true);
    try {
      const payload = {
        month: currentMonth,
        category: data.category,
        budgetAmount: data.budgetAmount,
      };

      let response;
      if (editingBudget) {
        response = await budgetService.updateBudget(editingBudget.budgetId, {
          budgetAmount: data.budgetAmount,
        });
      } else {
        response = await budgetService.createBudget(payload);
      }

      if (response.success) {
        setShowBudgetModal(false);
        setEditingBudget(null);
        await queryClient.invalidateQueries(["budgets"]);
        await queryClient.invalidateQueries(["budgetSummary"]);
      }
    } catch (error) {
      console.error("Failed to save budget:", error);
    } finally {
      setIsSavingBudget(false);
    }
  };

  const handleDeleteBudget = async (budgetId: string) => {
    setIsDeletingBudgetId(budgetId);
    try {
      const response = await budgetService.deleteBudget(budgetId);
      if (response.success) {
        setShowDeleteModal(false);
        setDeleteId(null);
        await queryClient.invalidateQueries(["budgets"]);
        await queryClient.invalidateQueries(["budgetSummary"]);
      }
    } catch (error) {
      console.error("Failed to delete budget:", error);
    } finally {
      setIsDeletingBudgetId(null);
    }
  };

  const handleEditBudget = (budget: Budget) => {
    setEditingBudget(budget);
    setShowBudgetModal(true);
  };

  const formatCurrency = (value: number) => {
    if (!value && value !== 0) return "—";
    return `₹${value.toLocaleString()}`;
  };

  const summaryDataList: any[] = [
    {
      icon: <PiggyBank size={22} />,
      label: t("budget.totalBudget"),
      value: formatCurrency(summary.totalBudget),
      badge: t("dashboard.monthly"),
      description: t("budget.thisMonth"),
      variant: "income",
    },
    {
      icon: <TrendingDown size={22} />,
      label: t("budget.totalSpent"),
      value: formatCurrency(summary.totalSpent),
      badge: t("dashboard.monthly"),
      description: t("budget.thisMonth"),
      variant: "expense",
    },
    {
      icon: <TrendingUp size={22} />,
      label: t("budget.remainingBudget"),
      value: formatCurrency(summary.remainingBudget),
      badge: t("dashboard.monthly"),
      variant: "savings",
      percentage: remainingBudgetPercentage,
      hideArrow: true,
      compareText: t("budget.left"),
      color: remainingBudgetPercentage < 20 ? "red" : "green",
    },
    {
      icon: <Wallet size={22} />,
      label: t("budget.budgetUtilization"),
      value: budgetUsedPercentage.toFixed(2) + "%",
      badge: t("dashboard.overall"),
      description: t("budget.thisMonth"),
      variant: "balance",
      showProgressBar: true,
    },
  ];

  const budgetOverViewData =
    budgets?.map((item, index) => ({
      id: index + 1,
      category: item.category,
      icon: getCategoryIcon(item.category),
      budget: item.budget,
      spent: item.spent,
      remaining: item.remaining,
      progress: Number(item.progress.toFixed(0)),
    })) ?? [];

  const donutChartData =
    budgets?.map((item) => ({
      name: item.category,
      value: item.budget, // Pie uses this
      amount: item.budget,
      percentage:
        summary.totalBudget > 0
          ? Number(((item.budget / summary.totalBudget) * 100).toFixed(1))
          : 0,
    })) ?? [];

  if (budgetsLoading || summaryLoading || incomeLoading) {
    return <DashboardSkeleton />;
  }
  return (
    <div className="budget-page">
      {/* Header */}
      <div className="page-header">
        <h1 style={{ color: "var(--ink)" }}>{t("budget.planning")}</h1>

        <div className="page-header-actions income-header-actions">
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
          <Button
            text={`+ ${t("budget.createBudget")}`}
            onClick={handleOpenBudgetModal}
          />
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

      {/* Summary Cards */}
      <div className="summary-grid">
        <SummaryCardsGrid summaryData={summaryDataList} />
      </div>

      <div className="dashboard-panels">
        <BudgetOverview data={budgetOverViewData} />

        <DonutChart
          marginTop={"-20px"}
          data={donutChartData}
          totalExpenses={summary.totalBudget}
          title={t("dashboard.expenseBreakdown")}
        />
      </div>

      {/* <SmartFinancialPlanner /> */}

      {/* Category Budget Cards */}
      <div className="budget-section">
        <div className="section-header">
          <h3>{t("budget.budgetCategories")}</h3>
        </div>

        {budgets?.length === 0 ? (
          <EmptyStateCard variant="budget" showButton={false} />
        ) : (
          <div className="budget-list">
            <table className="goal-table">
              <thead>
                <tr>
                  <th>{t("budget.category")}</th>
                  <th>{t("budget.title")}</th>
                  <th>{t("budget.spent")}</th>
                  <th>{t("budget.remaining")}</th>
                  <th>{t("budget.progress")}</th>
                  <th>{t("budget.status")}</th>
                  <th>{t("budget.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {budgets &&
                  budgets?.length > 0 &&
                  budgets?.map((item) => {
                    const status = getBudgetStatus(item.progress);
                    return (
                      <tr key={item.id}>
                        <td>
                          <div className="category">
                            <div className="category-icon">
                              {getCategoryIcon(item.category)}
                            </div>
                            <span>{item.category}</span>
                          </div>
                        </td>
                        <td>{item.budget.toLocaleString("en-IN")}</td>
                        <td>₹{item.spent.toLocaleString("en-IN")}</td>
                        <td>₹{item.remaining.toLocaleString("en-IN")}</td>
                        <td>
                          <div className="budget-progress">
                            <div
                              className={`budget-progress-fill ${
                                item.progress > 100
                                  ? "danger"
                                  : item.progress > 80
                                    ? "warning"
                                    : "success"
                              }`}
                              style={{
                                width: `${Math.min(item.progress, 100)}%`,
                              }}
                            />
                          </div>
                          <span>{item.progress.toFixed(0)}%</span>
                        </td>
                        <td>
                          <span
                            className="budget-status"
                            style={{
                              background: status.bg,
                              color: status.color,
                            }}
                          >
                            {status.text}
                          </span>
                        </td>
                        <td className="goal-actions-cell">
                          <button
                            style={{
                              color: "grey",
                              background: "none",
                              border: "none",
                              cursor: "pointer",
                              padding: 4,
                            }}
                            title="Edit"
                            onClick={() => handleEditBudget(item)}
                          >
                            <Pencil size={18} />
                          </button>
                          <button
                            style={{
                              color: "red",
                              background: "none",
                              border: "none",
                              cursor: "pointer",
                              padding: 4,
                            }}
                            title="Delete"
                            onClick={() => {
                              setShowDeleteModal(true);
                              setDeleteId(item.budgetId || "");
                            }}
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && deleteId && (
        <Modal
          title="Delete Budget"
          onClose={() => {
            setShowDeleteModal(false);
            setDeleteId(null);
          }}
        >
          <div style={{ color: "var(--ink)", marginBottom: "20px" }}>
            <p>Are you sure you want to delete this budget?</p>
            <p
              style={{
                fontSize: "0.9rem",
                color: "var(--ink-soft)",
                marginTop: "10px",
              }}
            >
              This action cannot be undone.
            </p>
          </div>
          <div className="form-actions">
            <button
              className="button secondary"
              onClick={() => {
                if (isDeletingBudgetId) return;
                setShowDeleteModal(false);
                setDeleteId(null);
              }}
              disabled={!!isDeletingBudgetId}
            >
              Cancel
            </button>
            <button
              className="button primary"
              style={{ backgroundColor: "#ef4444" }}
              onClick={() => handleDeleteBudget(deleteId)}
              disabled={!!isDeletingBudgetId}
            >
              {isDeletingBudgetId ? "Deleting..." : "Delete"}
            </button>
          </div>
        </Modal>
      )}

      {/* Budget Table removed (unused) */}

      <CreateBudgetModal
        open={showBudgetModal}
        onClose={() => {
          setShowBudgetModal(false);
          setEditingBudget(null);
        }}
        onSubmit={handleCreateBudget}
        initialData={
          editingBudget
            ? {
                month: currentMonth,
                category: editingBudget.category,
                budgetAmount: editingBudget.budget,
                notes: "",
              }
            : undefined
        }
      />
    </div>
  );
}
