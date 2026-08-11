import type { ReactNode } from "react";
import { ArrowUp, ArrowDown } from "lucide-react";

interface SummaryData {
  icon: ReactNode;
  label: string;
  value: string | number;
  badge: string;
  comparison?: string;
  variant: "income" | "expense" | "savings" | "balance" | "rate" | "investment";
  percentage?: number;
  description?: string;
  hideArrow?: boolean;
  compareText?: string;
  color?: string;
  showProgressBar?: boolean;
  type?: "income" | "expense" | "savings" | "balance" | "rate" | "investment";
}

interface SummaryCardsGridProps {
  summaryData: SummaryData[];
  isLoading?: boolean;
  changes?: any;
}

export default function SummaryCardsGrid({
  summaryData,
  isLoading = false,
}: SummaryCardsGridProps) {
  if (isLoading) {
    return (
      <div className="summary-grid">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div
            key={idx}
            className="modern-card skeleton"
            style={{ minHeight: "140px" }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="summary-grid">
      {summaryData.map((item) => {
        const isPositiveChange = item.percentage >= 0;

        const type = item.type ?? item.variant;

        return (
          <article
            key={item.label}
            className={`modern-card modern-card-${item.variant}`}
          >
            <div className="modern-card-top">
              <div className="modern-card-icon">{item.icon}</div>
              <div
                className="modern-card-body -mt-[5px]"
                style={{ marginLeft: "8px" }}
              >
                <span className="modern-card-label">{item.label}</span>

                <h2>{item.value}</h2>
                {item.percentage || item.percentage === 0 ? (
                  <div
                    style={{
                      marginTop: "8px",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    {!item.hideArrow && (
                      <>
                        {type === "expense" && !isPositiveChange ? (
                          <ArrowDown
                            size={16}
                            strokeWidth={2.5}
                            className="-mt-[1px]"
                            style={{ color: "#22c55e" }}
                          />
                        ) : type === "expense" && isPositiveChange ? (
                          <ArrowUp
                            size={16}
                            strokeWidth={2.5}
                            className="-mt-[1px]"
                            style={{ color: "#ef4444" }}
                          />
                        ) : isPositiveChange ? (
                          <ArrowUp
                            size={16}
                            strokeWidth={2.5}
                            className="-mt-[1px]"
                            style={{ color: "#22c55e" }}
                          />
                        ) : (
                          <ArrowDown
                            size={16}
                            strokeWidth={2.5}
                            className="-mt-[1px]"
                            style={{ color: "#ef4444" }}
                          />
                        )}
                      </>
                    )}
                    <span style={{ color: item.color ?? "" }}>
                      {Math.abs(item.percentage)}%{" "}
                    </span>

                    <span
                      className="text-gray-500 font-medium"
                      style={{ color: item.color ?? "" }}
                    >
                      {item.compareText}
                    </span>
                  </div>
                ) : (
                  <div
                    style={{
                      marginTop: "8px",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <span className="text-gray-500 font-medium">
                      {item.description}
                    </span>
                  </div>
                )}
              </div>
            </div>
            <div style={{ marginTop: "10px" }}>
              {item.showProgressBar && (
                <div className="progress-track">
                  <div
                    className="progress-fill progress-savings"
                    style={{
                      width: `${item.value}`,
                    }}
                  />
                </div>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
