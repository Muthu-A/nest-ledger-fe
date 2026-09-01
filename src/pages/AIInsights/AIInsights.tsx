import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import {
  Lightbulb,
  TrendingUp,
  Target,
  AlertCircle,
  Zap,
  Calendar,
  Award,
  AlertTriangle,
  PiggyBank,
} from "lucide-react";
import { useAIInsights } from "../../hooks/useAIInsights";
import "./ai-insights.css";
import ExpensePageSkeleton from "../Expenses/ExpensePageSkeleton";

export default function AIInsightsPage() {
  const { t } = useTranslation();
  const { data, isLoading, isFetching, refetch } = useAIInsights();

  const handleRefresh = useCallback(() => {
    void refetch();
  }, [refetch]);

  if (isLoading) {
    return <ExpensePageSkeleton />;
  }

  // if (!data) {
  //   return (
  //     <div className="ai-insights-page" style={{ padding: "20px" }}>
  //       <div className="planner-card">
  //         <div className="empty-state">
  //           <Lightbulb size={48} />
  //           <h2>{t("aiInsights.noRecommendations")}</h2>
  //           <p style={{color:'black'}}>{t("aiInsights.noRecommendationsDescription")}</p>
  //           <button onClick={handleRefresh} className="btn-primary">
  //             {t("aiInsights.generateAnalysis")}
  //           </button>
  //         </div>
  //       </div>
  //     </div>
  //   );
  // }

  const {
    summary,
    spendingInsights,
    goalInsights,
    investmentInsights,
    emergencyFundInsights,
    savingsTips,
    achievements,
    risks,
    monthlyForecast,
    goalSuggestions,
  }: any = data;

  return (
    <div className="ai-insights-page" style={{ padding: "20px" }}>
      {/* Header */}
      <div className="planner-header">
        <div className="header-content">
          <Lightbulb size={24} />
          <h1 style={{ color: "var(--ink)" }}>{t("aiInsights.aiFinancialInsights")}</h1>
        </div>
        <button
          onClick={handleRefresh}
          className={`btn-refresh ${isFetching ? "spinning" : ""}`}
          disabled={isFetching}
        >
          ↻
        </button>
      </div>

      {/* Health Score Card */}
      {summary && (
        <div className="planner-card score-card">
          <div className="score-content">
            <div className="score-display">
              <div className="score-circle">
                <span className="score-value" style={{ color: "#16a34a" }}>
                  {summary.financialHealthScore}
                </span>
                <span className="score-label" style={{ color: "var(--ink)" }}>
                  {t("aiInsights.score")}
                </span>
              </div>
            </div>
            <div className="score-info">
              <h3 style={{ color: "var(--ink)" }}>{t("aiInsights.financialHealth")}</h3>
              <p
                style={{ color: "var(--ink)" }}
                className={`status-badge status-${summary.overallStatus.toLowerCase()}`}
              >
                {summary.overallStatus}
              </p>
              <p className="score-message" style={{ color: "var(--ink)" }}>
                {summary.message}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Monthly Forecast */}
      {monthlyForecast && (
        <div className="planner-card forecast-card">
          <div className="forecast-header">
            <Calendar size={20} />
            <h3 style={{ color: "var(--ink)" }}>{t("aiInsights.monthlyForecast")}</h3>
          </div>
          <div className="forecast-grid">
            <div className="forecast-item">
              <span className="forecast-label" style={{ color: "var(--ink)" }}>
                {t("aiInsights.projectedIncome")}
              </span>
              <span className="forecast-value income">
                ₹{monthlyForecast.projectedIncome?.toLocaleString()}
              </span>
            </div>
            <div className="forecast-item">
              <span className="forecast-label" style={{ color: "var(--ink)" }}>
                {t("aiInsights.projectedExpenses")}
              </span>
              <span className="forecast-value expense">
                ₹{monthlyForecast.projectedExpenses?.toLocaleString()}
              </span>
            </div>
            <div className="forecast-item">
              <span className="forecast-label" style={{ color: "var(--ink)" }}>
                {t("aiInsights.projectedSavings")}
              </span>
              <span className="forecast-value savings">
                ₹{monthlyForecast.projectedSavings?.toLocaleString()}
              </span>
            </div>
            <div className="forecast-item">
              <span className="forecast-label" style={{ color: "var(--ink)" }}>
                {t("aiInsights.projectedInvestments")}
              </span>
              <span className="forecast-value investment">
                ₹{monthlyForecast.projectedInvestments?.toLocaleString()}
              </span>
            </div>
            <div className="forecast-item">
              <span className="forecast-label" style={{ color: "var(--ink)" }}>
                {t("aiInsights.goalContributions")}
              </span>
              <span className="forecast-value goal">
                ₹{monthlyForecast.projectedGoalContributions?.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Achievements */}
      {achievements && achievements.length > 0 && (
        <section className="planner-section">
          <h2 style={{ color: "var(--ink)" }}>{t("aiInsights.yourAchievements")}</h2>
          <div className="achievements-grid">
            {achievements.map((achievement, idx) => (
              <div key={idx} className="achievement-card">
                <div className="achievement-icon">
                  <Award size={20} />
                </div>
                <h4 style={{ color: "var(--ink)" }}>{achievement.title}</h4>
                <p style={{ color: "var(--ink)" }}>{achievement.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Spending Insights */}
      {spendingInsights && spendingInsights.length > 0 && (
        <section className="planner-section">
          <h2 style={{ color: "var(--ink)" }}>{t("aiInsights.spendingAndSavings")}</h2>
          <div className="insights-list">
            {spendingInsights.map((insight, idx) => (
              <div key={idx} className="insight-item spending-insight">
                <div className="insight-icon">
                  <PiggyBank size={18} />
                </div>
                <div className="insight-content">
                  <h4 style={{ color: "var(--ink)" }}>{insight.title}</h4>
                  <p style={{ color: "var(--ink)" }}>{insight.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Investment Insights */}
      {investmentInsights && investmentInsights.length > 0 && (
        <section className="planner-section">
          <h2 style={{ color: "var(--ink)" }}>{t("aiInsights.investmentPerformance")}</h2>
          <div className="insights-list">
            {investmentInsights.map((insight, idx) => (
              <div key={idx} className="insight-item investment-insight">
                <div className="insight-icon">
                  <TrendingUp size={18} />
                </div>
                <div className="insight-content">
                  <h4 style={{ color: "var(--ink)" }}>{insight.title}</h4>
                  <p style={{ color: "var(--ink)" }}>{insight.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Emergency Fund Insights */}
      {emergencyFundInsights && emergencyFundInsights.length > 0 && (
        <section className="planner-section">
          <h2 style={{ color: "var(--ink)" }}>{t("aiInsights.emergencyFundStatus")}</h2>
          <div className="insights-list">
            {emergencyFundInsights.map((insight, idx) => (
              <div key={idx} className="insight-item emergency-insight">
                <div className="insight-icon">
                  <AlertCircle size={18} />
                </div>
                <div className="insight-content">
                  <h4 style={{ color: "var(--ink)" }}>{insight.title}</h4>
                  <p style={{ color: "var(--ink)" }}>{insight.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Goal Insights */}
      {goalInsights && goalInsights.length > 0 && (
        <section className="planner-section">
          <h2 style={{ color: "var(--ink)" }}>{t("aiInsights.goalTracking")}</h2>
          <div className="insights-list">
            {goalInsights.map((insight, idx) => (
              <div
                key={idx}
                className={`insight-item goal-insight ${insight.status?.toLowerCase()}`}
              >
                <div className="insight-icon">
                  <Target size={18} />
                </div>
                <div className="insight-content">
                  <h4 style={{ color: "var(--ink)" }}>{insight.goalName}</h4>
                  <p style={{ color: "var(--ink)" }}>{insight.description}</p>
                  {insight.status && (
                    <span className="goal-status" style={{ color: "var(--ink)" }}>{insight.status}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Savings Tips */}
      {savingsTips && savingsTips.length > 0 && (
        <section className="planner-section">
          <h2 style={{ color: "var(--ink)" }}>{t("aiInsights.savingsTipsTitle")}</h2>
          <div className="insights-list">
            {savingsTips.map((tip, idx) => (
              <div key={idx} className="insight-item tip-insight">
                <div className="insight-icon">
                  <Zap size={18} />
                </div>
                <div className="insight-content">
                  <h4 style={{ color: "var(--ink)" }}>{tip.title}</h4>
                  <p style={{ color: "var(--ink)" }}>{tip.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Goal Suggestions */}
      {goalSuggestions && goalSuggestions.length > 0 && (
        <section className="planner-section">
          <h2 style={{ color: "var(--ink)" }}>{t("aiInsights.goalContributionTargets")}</h2>
          <div className="insights-list">
            {goalSuggestions.map((suggestion, idx) => (
              <div key={idx} className="insight-item suggestion-item">
                <div className="insight-icon">
                  <Target size={18} />
                </div>
                <div className="insight-content">
                  <h4 style={{ color: "var(--ink)" }}>{suggestion.goal}</h4>
                  <p style={{ color: "var(--ink)" }}>
                    {suggestion.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Risks */}
      {risks && risks.length > 0 && (
        <section className="planner-section">
          <h2 style={{ color: "var(--ink)" }}>{t("aiInsights.areasToImprove")}</h2>
          <div className="insights-list">
            {risks.map((risk, idx) => (
              <div key={idx} className="insight-item risk-item">
                <div className="insight-icon">
                  <AlertTriangle size={18} />
                </div>
                <div className="insight-content">
                  <h4 style={{ color: "var(--ink)" }}>{risk.title}</h4>
                  <p style={{ color: "var(--ink)" }}>{risk.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
