import { useQuery } from "@tanstack/react-query";
import { goalService } from "../../services/goalService";
import EmptyStateCard from "./EmptyStateCard";
import { useNavigate } from "react-router-dom";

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

export default function GoalsProgressComponent() {
  const { data: goalsResp, isLoading } = useQuery({
    queryKey: ["goals"],
    queryFn: () => goalService.getAllGoals(),
  });
  const navigate = useNavigate();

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

  if (isLoading) {
    return (
      <section className="panel goals-panel">
        <div className="section-header">
          <h3 style={{ color: "var(--ink)" }}>Goals Progress</h3>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="skeleton" style={{ height: "60px" }} />
          ))}
        </div>
      </section>
    );
  }

  if (goals.length === 0) {
    return (
      <section className="panel goals-panel">
        <div className="section-header">
          <h3 style={{ color: "var(--ink)" }}>Goals Progress</h3>
        </div>
        <EmptyStateCard variant="goals" showButton={false} />
      </section>
    );
  }

  const activeGoalsList = goals.filter((goal) => goal.status === "ACTIVE");

  return (
    <section className="panel goals-panel">
      <div className="section-header">
        <h3 style={{ color: "var(--ink)" }}>Goals Progress</h3>
      </div>

      <div className="goals-content">
        <div className="goals-list">
          {activeGoalsList.map((goal) => {
            const progress = (goal.currentAmount / goal.targetAmount) * 100;

            return (
              <div key={goal.id} className="goal-item">
                <div className="goal-header">
                  <div className="goal-info">
                    <div className="goal-icon">🎯</div>

                    <div>
                      <h4
                        style={{
                          color: "var(--ink)",
                          margin: "0 0 4px",
                        }}
                      >
                        {goal.goalName}
                      </h4>

                      <p
                        style={{
                          color: "var(--ink-soft)",
                          fontSize: 12,
                          margin: 0,
                        }}
                      >
                        ₹{goal.currentAmount.toLocaleString()} / ₹
                        {goal.targetAmount.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <span
                    style={{
                      color: "#16A34A",
                      fontWeight: 700,
                    }}
                  >
                    {Math.round(progress)}%
                  </span>
                </div>

                <div className="goal-progress-bar">
                  <div
                    className="goal-progress-fill"
                    style={{
                      width: `${progress}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "center" }}>
          {/* {onViewAll && ( */}
          <button
            onClick={() => navigate("/goals")}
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
            View Goals →
          </button>
          {/* )} */}
        </div>
      </div>
    </section>
  );
}
