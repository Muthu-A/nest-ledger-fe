import { type Investment } from "../../types/investment";
import { formatCurrency } from "../../utils/currency";
import { formatDate } from "../../utils/helpers";
import { Eye, Edit3, Copy, Trash2 } from "lucide-react";
import "../../pages/Investments/investments.css";
import EmptyStateCard from "../common/EmptyStateCard";

interface InvestmentTableProps {
  investments: any[];
  onView: (investment: Investment) => void;
  onEdit: (investment: Investment) => void;
  onDelete: (investment: Investment) => void;
  onDuplicate: (investment: Investment) => void;
}

const getCategoryClass = (category: string) => {
  switch (category.toLowerCase()) {
    case "mutual funds":
      return "badge-green";

    case "gold":
      return "badge-yellow";

    case "stocks":
      return "badge-blue";

    case "fixed deposits":
      return "badge-purple";

    case "ppf":
      return "badge-pink";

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
  onDuplicate,
}: InvestmentTableProps) {
  if (!investments || investments.length === 0) {
    return (
         <EmptyStateCard showButton={false} variant="transactions"  title="No Investments Found" description="You haven't made any investments yet." />
    );
  }

  return (
    <div className="table-scroll">
      <table className="investment-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Investment</th>
            <th>Category</th>
            <th>Amount</th>
            <th>Platform/Source</th>
            <th>Type</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {investments?.map((item) => (
            <tr key={item.id}>
              <td>{formatDate(item?.purchaseDate)}</td>

              <td>
                <strong>{item?.investmentName}</strong>
              </td>

              <td>
                <span
                  className={`table-badge ${getCategoryClass(item?.category)}`}
                >
                  {item?.category}
                </span>
              </td>

              <td>
                <strong>{formatCurrency(item?.amountInvested)}</strong>
              </td>

              <td>{item?.platform}</td>

              <td>
                <span className={`table-badge ${getTypeClass(item?.category)}`}>
                  {item?.category}
                </span>
              </td>

              <td>
                <span className="table-badge badge-success">
                  {item?.status}
                </span>
              </td>

              <td>
                <div className="table-row-actions">
                  <button onClick={() => onView(item)}>
                    <Eye size={16} style={{ color: "blue" }} />
                  </button>

                  <button onClick={() => onEdit(item)}>
                    <Edit3 size={16} style={{ color: "blue" }} />
                  </button>
                  <button className="danger" onClick={() => onDelete(item)}>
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
