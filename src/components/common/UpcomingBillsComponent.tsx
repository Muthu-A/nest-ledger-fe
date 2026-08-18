import { Zap, Wifi, Droplets, Calendar } from "lucide-react";
import { useTranslation } from "react-i18next";
import EmptyStateCard from "./EmptyStateCard";
import { formatDate } from "../../utils/helpers";
import { useNavigate } from "react-router-dom";

interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  daysRemaining: number;
  status: "upcoming" | "overdue" | "paid";
  icon?: React.ReactNode;
}

interface UpcomingBillsComponentProps {
  bills: any[];
  onViewAll?: () => void;
  isLoading?: boolean;
  showStatusBadge?: boolean;
  title?: string;
  showButton?: boolean;
}

const defaultIcons: Record<string, React.ReactNode> = {
  electricity: <Zap size={20} />,
  internet: <Wifi size={20} />,
  water: <Droplets size={20} />,
};

export default function UpcomingBillsComponent({
  bills,
  title,
  onViewAll,
  isLoading = false,
  showStatusBadge = true,
  showButton = true,
}: UpcomingBillsComponentProps) {
  const { t } = useTranslation();
  const resolvedTitle = title || t("bills.upcomingBills");

  const navigate = useNavigate();
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <span className="badge-paid">{t("bills.paid")}</span>;
      case "overdue":
        return <span className="badge-overdue">{t("bills.overdue")}</span>;
      case "upcoming":
      default:
        return <span className="badge-upcoming">{t("bills.upcoming")}</span>;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "#22C55E";
      case "overdue":
        return "#EF4444";
      case "upcoming":
      default:
        return "#F59E0B";
    }
  };

  if (isLoading) {
    return (
      <section className="panel upcoming-bills-panel">
        <div className="section-header">
          <h3 style={{ color: "var(--ink)" }}>{resolvedTitle}</h3>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="skeleton" style={{ height: "60px" }} />
          ))}
        </div>
      </section>
    );
  }

  if (!bills || bills.length === 0) {
    return (
      <section className="panel upcoming-bills-panel">
        <div className="section-header">
          <h3 style={{ color: "var(--ink)" }}>{resolvedTitle}</h3>
        </div>
        <EmptyStateCard
          variant="bills"
          showButton={false}
          title={t("bills.noBillsFound")}
          description={t("bills.noPaidBillsAtTheMoment")}
        />
      </section>
    );
  }

  return (
    <section
      className="panel upcoming-bills-panel"
      style={{ display: "flex", flexDirection: "column", minHeight: 0 }}
    >
      <div className="section-header">
        <h3 style={{ color: "var(--ink)" }}>{resolvedTitle}</h3>
      </div>

      <div
        className="bills-list"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          overflowY: "auto",
          flex: 1,
          minHeight: 0,
          maxHeight: "420px",
          paddingRight: "6px",
        }}
      >
        {bills.map((bill) => {
          const title = bill?.title || bill?.billTitle || "Untitled Bill";
          const date = bill?.paidDate || bill?.dueDate || null;
          return (
            <div key={bill._id} className="bill-item">
              <div className="bill-left">
                <div
                  className="bill-icon"
                  style={{ color: getStatusColor(bill.status) }}
                >
                  {bill.icon || defaultIcons[title.toLowerCase()] || (
                    <Calendar size={20} />
                  )}
                </div>
                <div className="bill-info">
                  <h4 style={{ color: "var(--ink)", margin: "0 0 4px 0" }}>
                    {title}
                  </h4>
                  <p
                    style={{
                      color: "var(--ink-soft)",
                      fontSize: "12px",
                      margin: 0,
                    }}
                  >
                    {bill?.paidDate
                      ? `${t("bills.paid")}: ${formatDate(date)}`
                      : `${t("bills.dueDate")}: ${formatDate(date)}`}
                  </p>
                </div>
              </div>
              <div className="bill-right">
                <div style={{ textAlign: "right" }}>
                  <p
                    style={{
                      color: "var(--ink)",
                      fontWeight: "600",
                      margin: "0 0 4px 0",
                    }}
                  >
                    ₹{bill?.amount?.toLocaleString()}
                  </p>
                  {showStatusBadge && getStatusBadge(bill?.status)}
                </div>
              </div>
            </div>
          );
        })}

        {showButton && (
          <div style={{ display: "flex", justifyContent: "center" }}>
            {/* {onViewAll && ( */}
            <button
              onClick={() => navigate("/bills")}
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
              {t("bills.viewBills")} →
            </button>
            {/* )} */}
          </div>
        )}
      </div>
    </section>
  );
}
