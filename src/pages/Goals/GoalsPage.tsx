import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Target,
  CheckCircle,
  Zap,
  TrendingUp,
  Pencil,
  Trash2,
  Home,
  Car,
  Plane,
  GraduationCap,
  Shield,
  Heart,
  PiggyBank,
  Briefcase,
  Gift,
} from "lucide-react";
import DonutChart from "../../components/common/DonutChart";
import GoalsOverviewChart from "./GoalsOverviewChart";
import "./goals.css";
import "../Dashboard/dashboard.css";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import CreateGoalModal from "./CreateGoalModal";
import { useIncome } from "../../hooks/useIncome";
import { goalService } from "../../services/goalService";
import GoalsSkeleton from "./GoalsSkeleton";
import SummaryCardsGrid from "../../components/common/SummaryCardsGrid";
import EmptyStateCard from "../../components/common/EmptyStateCard";
import { useTranslation } from "react-i18next";

const formatIndianAmount = (amount: number): string => {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(1)}Cr`;
  } else if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)}L`;
  } else if (amount >= 1000) {
    return `₹${(amount / 1000).toFixed(1)}K`;
  } else {
    return `₹${amount.toFixed(0)}`;
  }
};

interface Goal {
  id?: string;
  goalId?: string;
  goalName: string;
  category?: string;
  targetAmount: number;
  currentAmount: number;
  targetDate?: string;
  notes?: string;
  status: "ACTIVE" | "COMPLETED" | "PAUSED";
  progress?: number;
  remainingAmount?: number;
}

const getGoalIcon = (goal: any) => {
  const value = `${goal.goalName} ${goal.category || ""}`.toLowerCase();

  if (value.includes("house") || value.includes("home"))
    return {
      icon: <Home size={18} />,
      bg: "#EEF4FF",
      color: "#3B82F6",
    };

  if (value.includes("car") || value.includes("vehicle"))
    return {
      icon: <Car size={18} />,
      bg: "#F4EFFF",
      color: "#8B5CF6",
    };

  if (
    value.includes("travel") ||
    value.includes("vacation") ||
    value.includes("trip")
  )
    return {
      icon: <Plane size={18} />,
      bg: "#ECFDF5",
      color: "#16A34A",
    };

  if (value.includes("education") || value.includes("study"))
    return {
      icon: <GraduationCap size={18} />,
      bg: "#FFF7ED",
      color: "#F59E0B",
    };

  if (value.includes("emergency"))
    return {
      icon: <Shield size={18} />,
      bg: "#FEF2F2",
      color: "#EF4444",
    };

  if (value.includes("wedding"))
    return {
      icon: <Heart size={18} />,
      bg: "#FDF2F8",
      color: "#EC4899",
    };

  if (value.includes("retirement"))
    return {
      icon: <PiggyBank size={18} />,
      bg: "#ECFEFF",
      color: "#06B6D4",
    };

  if (value.includes("business"))
    return {
      icon: <Briefcase size={18} />,
      bg: "#EFF6FF",
      color: "#2563EB",
    };

  if (value.includes("gift"))
    return {
      icon: <Gift size={18} />,
      bg: "#F5F3FF",
      color: "#7C3AED",
    };

  return {
    icon: <Target size={18} />,
    bg: "#F3F4F6",
    color: "#6B7280",
  };
};

export default function GoalsPage() {
  const { t } = useTranslation();
  const [isContributionOpen, setIsContributionOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  // derive goals from query result
  // const [goalsData, setGoalsData] = useState<Goal[]>([]);
  const [contributionHistory, setContributionHistory] = useState<any[]>([]);
  const [showContributionHistory, setShowContributionHistory] = useState(false);
  const [editingContribution, setEditingContribution] = useState<any>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isSavingGoal, setIsSavingGoal] = useState(false);
  const [isSavingContribution, setIsSavingContribution] = useState(false);
  const [isDeletingGoal, setIsDeletingGoal] = useState(false);
  const [isDeletingContribution, setIsDeletingContribution] = useState(false);

  const queryClient = useQueryClient();
  const { backendIncome, loading: incomeLoading }: any = useIncome();
  const [actionError, setActionError] = useState<string | null>(null);

  const {
    data: goalsResp,
    isLoading,
    refetch,
  } = useQuery({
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

  useEffect(() => {
    if (backendIncome?.incomes?.length > 0) {
      setActionError(null);
    }
  }, [backendIncome?.incomes?.length]);

  const totalTarget = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
  const totalSaved = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);
  const totalGoals = goals.length;
  const savedPercentage =
    totalTarget > 0 ? Number(((totalSaved / totalTarget) * 100).toFixed(1)) : 0;
  const activeGoals = goals.filter((goal) => goal.status === "ACTIVE").length;
  const completedGoals = goals.filter((goal) => goal.status === "COMPLETED");

  const overviewData = goals.map((goal) => ({
    name: goal.goalName,
    target: goal.targetAmount,
    saved: goal.currentAmount,
    remaining: Math.max(goal.targetAmount - goal.currentAmount, 0),
  }));

  const categorySummary = goals.reduce(
    (acc, goal) => {
      const category = goal.category || "Other";
      if (!acc[category]) {
        acc[category] = { name: category, amount: 0 };
      }
      acc[category].amount += goal.targetAmount;
      return acc;
    },
    {} as Record<string, { name: string; amount: number }>,
  );

  const categoryBreakdown = Object.values(categorySummary).map((item) => ({
    name: item.name,
    value: item.amount,
    amount: item.amount,
    percentage:
      totalTarget > 0 ? Math.round((item.amount / totalTarget) * 100) : 0,
  }));

  const formatCurrency = (value: number) => {
    if (!value && value !== 0) return "—";
    return `₹${value.toLocaleString()}`;
  };

  const summaryData: any[] = [
    {
      icon: <Target size={22} />,
      label: t("goals.totalGoals"),
      value: totalGoals,
      badge: t("dashboard.overall"),
      variant: "balance",
      description: t("goals.allGoals"),
    },
    {
      icon: <CheckCircle size={22} />,
      label: t("goals.completedGoals"),
      value: completedGoals.length,
      badge: t("dashboard.monthly"),
      variant: "income",
      description: t("goals.allGoals"),
    },
    {
      icon: <Zap size={22} />,
      label: t("budget.totalBudget"),
      value: formatCurrency(totalTarget),
      badge: t("dashboard.monthly"),
      variant: "expense",
      description: t("goals.allGoals"),
    },
    {
      icon: <TrendingUp size={22} />,
      label: t("budget.totalSpent"),
      value: formatCurrency(totalSaved),
      badge: t("dashboard.monthly"),
      variant: "savings",
      description:
        savedPercentage > 0
          ? `${savedPercentage}% ${t("budget.progress")}`
          : t("reports.totalSavings"),
    },
  ];

  const handleAddContribution = (goal: Goal) => {
    if (incomeLoading) {
      setActionError(
        "Please add income for this month before adding goal contributions.",
      );
      return;
    }

    if (backendIncome?.incomes?.length === 0) {
      setActionError(
        "Please add income for this month before adding goal contributions.",
      );
      return;
    }

    setActionError(null);
    setSelectedGoal(goal);
    setIsContributionOpen(true);
  };

  const handleOpenGoalModal = () => {
    if (incomeLoading) return;

    if (backendIncome?.incomes?.length === 0) {
      setActionError("Please add income for this month before creating goals.");
      return;
    }

    setActionError(null);
    setShowGoalModal(true);
  };

  const handleSaveContribution = async () => {
    if (!selectedGoal || !selectedGoal.goalId || !amount) return;
    setIsSavingContribution(true);
    try {
      await goalService.addContribution(selectedGoal.goalId, {
        amount: Number(amount),
        date: new Date().toISOString().split("T")[0],
        notes: notes || "",
      });
      setAmount("");
      setNotes("");
      setIsContributionOpen(false);
      await queryClient.invalidateQueries(["goals"]);
    } catch (error) {
      console.error("Failed to add contribution:", error);
    } finally {
      setIsContributionOpen(false);
      setIsSavingContribution(false);
    }
  };

  const handleCreateGoal = async (data: any) => {
    setIsSavingGoal(true);
    try {
      let response;
      if (editingGoal && editingGoal.goalId) {
        response = await goalService.updateGoal(editingGoal.goalId, data);
      } else {
        response = await goalService.createGoal(data);
      }
      if (response.success) {
        setShowGoalModal(false);
        setEditingGoal(null);
        await queryClient.invalidateQueries(["goals"]);
      }
    } catch (error) {
      console.error("Failed to save goal:", error);
    } finally {
      setIsSavingGoal(false);
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    setIsDeletingGoal(true);
    try {
      await goalService.deleteGoal(goalId);
      await queryClient.invalidateQueries(["goals"]);
    } catch (error) {
      console.error("Failed to delete goal:", error);
    } finally {
      setShowDeleteModal(false);
      setDeleteId(null);
      setIsDeletingGoal(false);
    }
  };

  const handleViewContributions = async (goal: Goal) => {
    if (!goal.goalId) return;
    try {
      const response: any = await goalService.getContributions(goal.goalId);
      setContributionHistory(response || []);
      setSelectedGoal(goal);
      setShowContributionHistory(true);
    } catch (error) {
      console.error("Failed to load contributions:", error);
    }
  };

  const handleEditGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setShowGoalModal(true);
  };

  const handleDeleteContribution = async (contributionId: string) => {
    setIsDeletingContribution(true);
    try {
      const response = await goalService.deleteContribution(contributionId);
      if (response.success) {
        if (selectedGoal && selectedGoal.goalId) {
          handleViewContributions(selectedGoal);
        }
        await queryClient.invalidateQueries(["goals"]);
      }
    } catch (error) {
      console.error("Failed to delete contribution:", error);
    } finally {
      setIsDeletingContribution(false);
    }
  };

  const handleEditContribution = async (
    contributionId: string,
    updatedAmount: number,
    updatedNotes: string,
  ) => {
    setIsSavingContribution(true);
    try {
      await goalService.updateContribution(contributionId, {
        amount: updatedAmount,
        notes: updatedNotes,
      });
      setEditingContribution(null);
      if (selectedGoal && selectedGoal.goalId) {
        handleViewContributions(selectedGoal);
      }
      await queryClient.invalidateQueries(["goals"]);
    } catch (error) {
      console.error("Failed to update contribution:", error);
    } finally {
      setIsSavingContribution(false);
    }
  };

  if (isLoading) {
    return <GoalsSkeleton />;
  }

  return (
    <div className="goals-page">
      {/* Header */}
      <div className="page-header">
        <h1 style={{ color: "var(--ink)" }}>{t("goals.title")}</h1>
        <Button
          text={t("goals.createGoal")}
          onClick={handleOpenGoalModal}
          loading={false}
        />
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
        <SummaryCardsGrid summaryData={summaryData} isLoading={isLoading} />
      </div>
      <div className="dashboard-panels">
        <GoalsOverviewChart data={overviewData} />

        <DonutChart
          marginTop="-20px"
          data={categoryBreakdown}
          totalExpenses={totalTarget}
          title={t("goals.goalOverview")}
        />
      </div>

      <section className="goal-table-panel">
        <div className="panel-header">
          <div>
            <h3>{t("goals.yourGoals")}</h3>
          </div>
        </div>

        <div className="goal-table-wrapper">
          {goals.length === 0 ? (
            <div className="ledger-empty">
              <EmptyStateCard variant="goals" />
            </div>
          ) : (
            <table className="goal-table">
              <thead>
                <tr>
                  <th>{t("goals.goal")}</th>
                  <th>{t("goals.category")}</th>
                  <th>{t("goals.targetAmount")}</th>
                  <th>{t("goals.savedAmount")}</th>
                  <th>{t("goals.progress")}</th>
                  <th>{t("goals.targetDate")}</th>
                  <th>{t("goals.status")}</th>
                  <th>{t("goals.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {goals.map((goal) => {
                  const progress =
                    goal.targetAmount > 0
                      ? (goal.currentAmount / goal.targetAmount) * 100
                      : 0;

                  return (
                    <tr key={goal.goalId || goal.id}>
                      <td>
                        {(() => {
                          const goalIcon = getGoalIcon(goal);

                          return (
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 12,
                              }}
                            >
                              <div
                                style={{
                                  width: 40,
                                  height: 40,
                                  borderRadius: "50%",
                                  background: goalIcon.bg,
                                  color: goalIcon.color,
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  flexShrink: 0,
                                }}
                              >
                                {goalIcon.icon}
                              </div>

                              <div>
                                <div
                                  style={{
                                    fontWeight: 600,
                                    color: "var(--ink)",
                                  }}
                                >
                                  {goal.goalName}
                                </div>

                                <div
                                  style={{
                                    fontSize: 12,
                                    color: "var(--ink-soft)",
                                  }}
                                >
                                  {goal.category || "General Goal"}
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </td>
                      <td>{goal.category || "Other"}</td>
                      <td>₹{goal.targetAmount.toLocaleString("en-IN")}</td>
                      <td>₹{goal.currentAmount.toLocaleString("en-IN")}</td>
                      <td>
                        <div className="table-progress">
                          <div
                            className="table-progress-fill"
                            style={{ width: `${Math.min(progress, 100)}%` }}
                          />
                        </div>
                        <span>{progress.toFixed(0)}%</span>
                      </td>
                      <td>
                        {goal.targetDate
                          ? new Date(goal.targetDate).toLocaleDateString(
                              "en-IN",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              },
                            )
                          : "-"}
                      </td>
                      <td>
                        <span
                          className={`status-badge status-${goal.status.toLowerCase()}`}
                        >
                          {goal.status === "ACTIVE"
                            ? "Active"
                            : goal.status === "COMPLETED"
                              ? "Completed"
                              : "Paused"}
                        </span>
                      </td>
                      <td className="goal-actions-cell">
                        {goal.status !== "COMPLETED" && (
                          <Button
                            text={"Add Contribution"}
                            loading={isSavingContribution}
                            onClick={() => handleAddContribution(goal)}
                          />
                        )}

                        <Button
                          text={"History"}
                          loading={false}
                          onClick={() => handleViewContributions(goal)}
                        />
                        {goal.status !== "COMPLETED" && (
                          <button
                            style={{
                              color: "grey",
                              background: "none",
                              border: "none",
                              cursor: "pointer",
                              padding: 4,
                            }}
                            title="Edit"
                            onClick={() => handleEditGoal(goal)}
                          >
                            <Pencil size={18} />
                          </button>
                        )}
                        {goal.status !== "COMPLETED" && (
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
                              setDeleteId(goal.goalId || goal.id || "");
                            }}
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {showDeleteModal && deleteId && (
        <Modal
          title="Delete Goal"
          onClose={() => {
            setShowDeleteModal(false);
            setDeleteId(null);
          }}
        >
          <div style={{ color: "var(--ink)", marginBottom: "20px" }}>
            <p>Are you sure you want to delete this Goal?</p>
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
                if (isDeletingGoal) return;
                setShowDeleteModal(false);
                setDeleteId(null);
              }}
              disabled={isDeletingGoal}
            >
              Cancel
            </button>
            <button
              className="button primary"
              style={{ backgroundColor: "#ef4444" }}
              onClick={() => handleDeleteGoal(deleteId)}
              disabled={isDeletingGoal}
            >
              {isDeletingGoal ? "Deleting..." : "Delete"}
            </button>
          </div>
        </Modal>
      )}
      {isContributionOpen && (
        <Modal
          title="Add Contribution"
          onClose={() => setIsContributionOpen(false)}
        >
          <div className="form-grid">
            <p style={{ color: "var(--ink)" }}>
              Goal:
              <strong>{selectedGoal?.goalName}</strong>
            </p>

            <label style={{ color: "var(--ink)" }}>
              Amount
              <input
                style={{ color: "var(--ink)" }}
                type="number"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                min="0"
                required
              />
            </label>
            <label style={{ color: "var(--ink)" }}>
              Notes
              <input
                style={{ color: "var(--ink)" }}
                type="text"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
              />
            </label>

            <div className="form-actions">
              <button
                style={{ color: "var(--ink)" }}
                type="button"
                className="button secondary"
                onClick={() => !isSavingContribution && setIsContributionOpen(false)}
                disabled={isSavingContribution}
              >
                Cancel
              </button>
              <Button
                text="Submit Contribution"
                onClick={() => handleSaveContribution()}
                loading={isSavingContribution}
                loadingText="Submitting..."
              />
            </div>
          </div>
        </Modal>
      )}
      {showContributionHistory && selectedGoal && (
        <Modal
          title={`Contribution History - ${selectedGoal.goalName}`}
          onClose={() => setShowContributionHistory(false)}
          modalStyle={{ width: "500px", maxHeight: "85vh" }}
          contentStyle={{ maxHeight: "calc(85vh - 110px)", overflowY: "auto" }}
        >
          <div style={{ maxHeight: 400, overflowY: "auto", marginTop: -12 }}>
            {contributionHistory && contributionHistory.length > 0 ? (
              <div>
                {contributionHistory.map((contribution) => (
                  <div
                    key={contribution.contributionId}
                    style={{
                      padding: 12,
                      border: "1px solid #e0e0e0",
                      borderRadius: 8,
                      marginBottom: 8,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <strong style={{ color: "var(--ink)" }}>
                        ₹{contribution.amount.toLocaleString("en-IN")}
                      </strong>
                      <p
                        style={{
                          color: "var(--ink-soft)",
                          fontSize: 12,
                          margin: "4px 0 0 0",
                        }}
                      >
                        {new Date(contribution.date).toLocaleDateString(
                          "en-IN",
                        )}
                      </p>
                      {contribution.notes && (
                        <p
                          style={{
                            color: "var(--ink-soft)",
                            fontSize: 12,
                            margin: "4px 0 0 0",
                          }}
                        >
                          {contribution.notes}
                        </p>
                      )}
                    </div>
                    {selectedGoal.status !== "COMPLETED" && (
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          style={{
                            color: "grey",
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            padding: 4,
                          }}
                          onClick={() => setEditingContribution(contribution)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          style={{
                            color: "red",
                            background: "none",
                            border: "none",
                            cursor: isDeletingContribution ? "not-allowed" : "pointer",
                            padding: 4,
                            opacity: isDeletingContribution ? 0.6 : 1,
                          }}
                          onClick={() =>
                            !isDeletingContribution &&
                            handleDeleteContribution(
                              contribution.contributionId,
                            )
                          }
                          disabled={isDeletingContribution}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: "var(--ink)", textAlign: "center" }}>
                No contributions yet
              </p>
            )}
          </div>
        </Modal>
      )}
      {editingContribution && (
        <Modal
          title="Edit Contribution"
          onClose={() => setEditingContribution(null)}
        >
          <EditContributionForm
            contribution={editingContribution}
            onSave={(amount, notes) => {
              handleEditContribution(
                editingContribution.contributionId,
                amount,
                notes,
              );
            }}
            onCancel={() => !isSavingContribution && setEditingContribution(null)}
            loading={isSavingContribution}
          />
        </Modal>
      )}
      <CreateGoalModal
        open={showGoalModal}
        onClose={() => {
          setShowGoalModal(false);
          setEditingGoal(null);
        }}
        onSubmit={handleCreateGoal}
        initialGoal={editingGoal}
      />
    </div>
  );
}

function EditContributionForm({
  contribution,
  onSave,
  onCancel,
  loading,
}: any) {
  const [amount, setAmount] = useState(contribution.amount);
  const [notes, setNotes] = useState(contribution.notes || "");

  return (
    <div className="form-grid">
      <label style={{ color: "var(--ink)" }}>
        Amount
        <input
          style={{ color: "var(--ink)" }}
          type="number"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          min="0"
        />
      </label>
      <label style={{ color: "var(--ink)" }}>
        Notes
        <input
          style={{ color: "var(--ink)" }}
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </label>
      <div className="form-actions">
        <button className="button secondary" onClick={onCancel}>
          Cancel
        </button>
        <Button
          text={"Save"}
          loading={loading}
          onClick={() => onSave(amount, notes)}
        />
      </div>
    </div>
  );
}
