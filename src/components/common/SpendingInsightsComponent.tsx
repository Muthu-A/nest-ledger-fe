import { AlertCircle, TrendingUp, Lightbulb, Target, Shield } from "lucide-react";
import EmptyStateCard from "./EmptyStateCard";
import { useEffect, useState, type ReactNode } from "react";
import { financialPlannerService } from "../../services/financialPlannerService";

interface InsightItem {
  type: "warning" | "info" | "tip";
  message: string;
  value?: number;
  category?: string;
}

interface SpendingInsightsComponentProps {
  isLoading?: boolean;
  selectedMonth?: any;
}

const recommendationTypeMap: { [key: string]: string } = {
  'GOAL_CONTRIBUTION': 'success',
  'ALERT': 'warning',
  'INVESTMENT': 'info',
  'EMERGENCY_FUND': 'info',
};

const recommendationIconMap: { [key: string]: ReactNode } = {
  'GOAL_CONTRIBUTION': <Target size={18} />,
  'ALERT': <Shield size={18} />,
  'INVESTMENT': <TrendingUp size={18} />,
  'EMERGENCY_FUND': <Shield size={18} />,
};

export default function SpendingInsightsComponent({
  insights,
  isLoading = false,
  selectedMonth,
}: SpendingInsightsComponentProps) {
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);

  useEffect(() => {
    loadPlannerData();
  }, [selectedMonth]);

  const loadPlannerData = async () => {
    try {
      setLoadingRecommendations(true);
      const response:any =
        await financialPlannerService.getPlannerData(selectedMonth);
      console.log('Planner data response:', response);
      if (response && response && Array.isArray(response.recommendations)) {
        setRecommendations(response.recommendations);
      } else if (Array.isArray(response)) {
        // Handle case where response is directly the recommendations array
        setRecommendations(response);
      } else {
        console.warn('Unexpected recommendations response format:', response);
        setRecommendations([]);
      }
    } catch (error) {
      console.error("Failed to load planner data:", error);
      setRecommendations([]);
    } finally {
      setLoadingRecommendations(false);
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case "warning":
        return <AlertCircle size={20} style={{ color: "#EF4444" }} />;
      case "info":
        return <TrendingUp size={20} style={{ color: "#3B82F6" }} />;
      case "tip":
      default:
        return <Lightbulb size={20} style={{ color: "#F59E0B" }} />;
    }
  };

  const getInsightBgColor = (type: string) => {
    switch (type) {
      case "warning":
        return "rgba(239, 68, 68, 0.1)";
      case "info":
        return "rgba(59, 130, 246, 0.1)";
      case "tip":
      default:
        return "rgba(245, 158, 11, 0.1)";
    }
  };

  if (isLoading || loadingRecommendations) {
    return (
      <section className="panel spending-insights-panel">
        <div className="section-header">
          <h3 style={{ color: "var(--ink)" }}>Spending Insights</h3>
        </div>
        <div className="skeleton" style={{ height: "120px" }} />
      </section>
    );
  }

  if (!recommendations || recommendations.length === 0) {
    return (
      <section className="panel spending-insights-panel">
        <div className="section-header">
          <h3 style={{ color: "var(--ink)" }}>Spending Insights</h3>
        </div>
        <EmptyStateCard variant="reports" showButton={false} />
      </section>
    );
  }

  return (
  <section className="panel spending-insights-panel">
    <div className="section-header">
      <h3 style={{ color: "var(--ink)" }}>
        Spending Insights
      </h3>
    </div>

    <div className="insights-scroll">
      <div className="insights-list">
        {recommendations.map((rec) => (
          <div
            key={rec.title}
            className={`recommendation-item ${
              recommendationTypeMap[rec.type] || "info"
            }`}
          >
            <div className="recommendation-icon">
              {recommendationIconMap[rec.type]}
            </div>

            <div className="recommendation-content">
              <strong>{rec.title}</strong>
              <p>{rec.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);
}
