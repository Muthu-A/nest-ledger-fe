import { useQuery } from "@tanstack/react-query";
import { Wallet, TrendingUp, AlertTriangle } from "lucide-react";
import EmptyStateCard from "./EmptyStateCard";
import { budgetService } from "../../services/budgetService";
import { useNavigate } from "react-router-dom";

interface BudgetItem {
  budget: number;
  spent: number;
  progress: number;
}

interface Props {
  onViewBudget?: () => void;
  selectedMonth?: string;
  isLoading?: boolean;
}

export default function BudgetOverviewComponent({
  onViewBudget,
  selectedMonth,
  isLoading = false,
}: Props) {
  const navigate = useNavigate();
  const { data: budgetsResp } = useQuery({
    queryKey: ["budgets", selectedMonth],
    queryFn: () => budgetService.getBudgetList(selectedMonth ?? ""),
  });

  const budgets: BudgetItem[] = Array.isArray(budgetsResp?.data)
    ? budgetsResp.data
    : Array.isArray(budgetsResp)
      ? budgetsResp
      : [];

  if (isLoading) {
    return (
      <section className="panel">
        <div className="section-header">
          <h3>Budget Overview</h3>
        </div>

        <div className="skeleton" style={{ height: 220 }} />
      </section>
    );
  }

  if (!budgets.length) {
    return (
      <section className="panel">
        <div className="section-header">
          <h3>Budget Overview</h3>
        </div>

        <EmptyStateCard variant="budget" onAction={onViewBudget} />
      </section>
    );
  }

  let totalBudget = 0;
  let totalSpent = 0;

  let onTrack = 0;
  let nearLimit = 0;
  let overspent = 0;

  budgets.forEach((item: BudgetItem) => {
    totalBudget += item.budget;
    totalSpent += item.spent;

    if (item.progress >= 100) {
      overspent++;
    } else if (item.progress >= 80) {
      nearLimit++;
    } else {
      onTrack++;
    }
  });

  const remaining = totalBudget - totalSpent;
  const isOverSpend = remaining < 0;

  const progress =
    totalBudget === 0
      ? 0
      : Math.min(Math.round((totalSpent / totalBudget) * 100), 100);

  return (
    <section className="panel budget-overview-panel">
      <div className="transactions-scroll">
        <div className="section-header">
          <h3 style={{ color: "var(--ink)" }}>Budget Overview</h3>
        </div>

        {/* Summary */}

        <div className="budget-summary-card">
          <div className="budget-summary-top">
            <Wallet size={38} color="#16A34A" />

            <div>
              <div className="summary-title">Total Budget</div>

              <div className="summary-budget">
                ₹{totalBudget.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="budget-progress">
            <div
              className={
                isOverSpend
                  ? "budget-progress-overfill"
                  : "budget-progress-fill"
              }
              style={{
                width: `${progress}%`,
              }}
            />
          </div>

          <div className="budget-progress-label">
            <span>₹{totalSpent.toLocaleString()} spent</span>

            <span style={{ color: isOverSpend ? "red" : "" }}>
              ₹{remaining.toLocaleString()} Remaining
            </span>

            <span>{progress}%</span>
          </div>
        </div>

        <div className="budget-status-list">
          <div
            className="budget-status success"
            style={{ justifyContent: "space-between" }}
          >
            <div>
              <span>🟢 On Track</span>
            </div>
            <div>
              <strong>{onTrack}</strong>
            </div>
          </div>

          <div
            className="budget-status warning"
            style={{ justifyContent: "space-between" }}
          >
            <div>
              <span>🟡 Near Limit</span>
            </div>
            <div>
              <strong>{nearLimit}</strong>
            </div>
          </div>

          <div
            className="budget-status danger"
            style={{ justifyContent: "space-between" }}
          >
            <div>
              <span>🔴 Overspent</span>
            </div>
            <div>
              <strong>{overspent}</strong>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "center" }}>
          {onViewBudget && (
            <button
              onClick={() => navigate("/budget")}
              style={{
                marginTop: "16px",
                padding: "12px 16px",
                background: "var(--bg-muted)",
                border: "1px solid #16A34A",
                borderRadius: "8px",
                color: "#16A34A",
                cursor: "pointer",
                fontSize: "12px",
                transition: "all 0.3s ease",
                width: "20%",
              }}
            >
              View Budgets →
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
