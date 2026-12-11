import { type Investment } from "../../types/investment";
import { formatCurrency } from "../../utils/currency";
import { formatDate } from "../../utils/helpers";
import { Eye, Edit3, Trash2 } from "lucide-react";
import "../../pages/Investments/investments.css";
import EmptyStateCard from "../common/EmptyStateCard";
import { useMemo, useState } from "react";

interface InvestmentTableProps {
  investments: any[];
  onView: (investment: Investment) => void;
  onEdit: (investment: Investment) => void;
  onDelete: (investment: Investment) => void;
  onDuplicate: (investment: Investment) => void;
  onDeactivate: (investment: Investment) => void;
  onActivate: (investment: Investment) => void;
}

const getCategoryClass = (category: string = "") => {
  const normalized = category.trim().toLowerCase();

  switch (normalized) {
    case "gold":
      return "badge-yellow";

    case "mutual fund":
    case "mutual funds":
      return "badge-green";

    case "sip":
      return "badge-blue";

    case "stocks":
      return "badge-blue";

    case "fd":
    case "fixed deposit":
    case "fixed deposits":
      return "badge-purple";

    case "rd":
    case "recurring deposit":
    case "recurring deposits":
      return "badge-cyan";

    case "ppf":
      return "badge-pink";

    case "savings account":
    case "savings":
      return "badge-teal";

    case "t-bill":
    case "tbill":
    case "t bill":
      return "badge-green";

    case "epf":
      return "badge-purple";

    case "postoffice":
    case "post office":
      return "badge-orange";

    case "crypto":
      return "badge-orange";

    case "real estate":
      return "badge-purple-light";

    case "emergency fund":
      return "badge-blue";

    case "others":
    default:
      return "badge-gray";
  }
};

const getTypeClass = (type: string) => {
  if (type) {
    switch (type.toLowerCase()) {
      case "sip":
        return "badge-blue-light";

      case "buy":
        return "badge-orange";

      case "purchase":
        return "badge-purple-light";

      case "deposit":
        return "badge-cyan";

      default:
        return "badge-gray";
    }
  }
  return "badge-gray";
};

export default function InvestmentTable({
  investments,
  onView,
  onEdit,
  onDelete,
  onDuplicate: _onDuplicate,
  onDeactivate,
  onActivate,
}: InvestmentTableProps) {
  const [activityFilter, setActivityFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const filteredActivity = useMemo(() => {
    if (activityFilter === "all") return investments;
    return investments.filter(
      (investment: any) =>
        investment.status?.toLowerCase() === activityFilter.toLowerCase(),
    );
  }, [investments, activityFilter]);

  if (!investments || investments.length === 0) {
    return (
      <EmptyStateCard
        showButton={false}
        variant="transactions"
        title="No Investments Found"
        description="You haven't made any investments yet."
      />
    );
  }

  return (
    <div className="table-scroll investment-table-wrapper">
      <div className="activity-filters">
        <button
          type="button"
          className={`filter-btn ${activityFilter === "all" ? "active" : ""}`}
          onClick={() => setActivityFilter("all")}
        >
          All
        </button>
        <button
          type="button"
          className={`filter-btn ${activityFilter === "active" ? "active" : ""}`}
          onClick={() => setActivityFilter("active")}
        >
          Active
        </button>
        <button
          type="button"
          className={`filter-btn ${activityFilter === "inactive" ? "active" : ""}`}
          onClick={() => setActivityFilter("inactive")}
        >
          In Active
        </button>
      </div>
      <table className="investment-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Investment</th>
            <th>Category</th>
            <th>Amount</th>
            <th>Created By</th>
            <th>Platform/Source</th>
            <th>Type</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredActivity?.map((item, index) => (
            <tr key={String(item?._id ?? item?.id ?? `investment-${index}`)}>
              <td>{formatDate(item?.purchaseDate)}</td>

              <td>
                <strong>{item?.investmentName}</strong>
              </td>

              <td>
                <span
                  className={`table-badge ${getCategoryClass(item?.category)}`}
                >
                  {item?.category==='postOffice'?'Post Office':item?.category}
                </span>
              </td>

              <td>
                <strong>{formatCurrency(item?.amountInvested)}</strong>
              </td>

              <td>
                <span
                >
                  {item?.userId?.name}
                </span>
              </td>

              <td>{item?.platform??'-'}</td>

              <td>
                <span className={`table-badge ${getTypeClass(item?.category)}`}>
                  {item?.category==='postOffice'?'Post Office':item?.category}
                </span>
              </td>

              <td>
                <span className={`table-badge ${item?.status === "ACTIVE" ? "badge-success" : "red"}`}>
                  {item?.status}
                </span>
              </td>

              <td>
                <div className="table-row-actions">
                  <button
                    type="button"
                    className="status-action-btn"
                    onClick={() => {
                      if (item?.status === "ACTIVE") onDeactivate(item);
                      else onActivate(item);
                    }}
                    style={{
                      color: item?.status === "ACTIVE" ? "#ef4444" : "#10b981",
                    }}
                  >
                    {item?.status === "ACTIVE" ? "Deactivate" : "Activate"}
                  </button>

                  <button type="button" onClick={() => onView(item)}>
                    <Eye size={16} style={{ color: "blue" }} />
                  </button>

                  <button type="button" onClick={() => onEdit(item)}>
                    <Edit3 size={16} style={{ color: "blue" }} />
                  </button>
                  <button type="button" className="danger" onClick={() => onDelete(item)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
