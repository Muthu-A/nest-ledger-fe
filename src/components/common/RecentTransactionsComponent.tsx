interface Transaction {
  id: string;
  description: string;
  category?: string;
  amount: number;
  date: string;
  type: "income" | "expense";
  icon?: string;
}

import EmptyStateCard from "./EmptyStateCard";

interface RecentTransactionsComponentProps {
  transactions: Transaction[];
  limit?: number;
  onViewAll?: () => void;
  isLoading?: boolean;
  height?: string;
}

const getCategoryEmoji = (category: string) => {
  const value = category?.toLowerCase() || "";

  if (value.includes("rent") || value.includes("house")) return "🏠";
  if (value.includes("grocery")) return "🛒";
  if (value.includes("food") || value.includes("restaurant")) return "🍔";
  if (value.includes("entertainment")) return "📺";
  if (value.includes("petrol") || value.includes("fuel")) return "⛽";
  if (value.includes("medical")) return "💊";
  if (value.includes("insurance")) return "🔑";
  if (value.includes("education")) return "📚";
  if (value.includes("travel")) return "✈️";
  if (value.includes("salary") || value.includes("income")) return "💰";
  if (value.includes("bonus")) return "🎁";
  if (value.includes("investment")) return "📈";

  return "💳";
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
};

export default function RecentTransactionsComponent({
  transactions,
  limit = 10,
  onViewAll,
  isLoading = false,
  height = "",
}: RecentTransactionsComponentProps) {
  const displayTransactions = transactions.slice(0, limit);

  if (isLoading) {
    return (
      <section className="panel recent-transactions-panel">
        <div className="section-header">
          <h3 style={{ color: "var(--ink)" }}>Recent Transactions</h3>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="skeleton" style={{ height: "50px" }} />
          ))}
        </div>
      </section>
    );
  }

  if (!transactions || transactions.length === 0) {
    return (
      <section className="panel recent-transactions-panel">
        <div className="section-header">
          <h3 style={{ color: "var(--ink)" }}>Recent Transactions</h3>
        </div>
        <EmptyStateCard variant="transactions" showButton={false} />
      </section>
    );
  }

  return (
    <section
      className="panel recent-transactions-panel"
      style={{ minHeight: height, maxHeight: height, height: height }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          marginBottom: "15px",
        }}
      >
        <h2 style={{ color: "var(--text)", margin: 0 }}>Recent Transactions</h2>
        {transactions.length > limit && (
          <span
            style={{
              color: "var(--text-muted)",
              fontSize: "14px",
            }}
          >
            (Last {limit} Transactions)
          </span>
        )}
      </div>

      <div className="recent-transactions-body">
        <div className="transactions-scroll">
          {displayTransactions.map((transaction) => (
            <div key={transaction.id} className="transaction-card">
              <div className="transaction-left">
                <div className="transaction-icon">
                  {transaction.icon ||
                    getCategoryEmoji(
                      transaction.category || transaction.description,
                    )}
                </div>

                <div className="transaction-content">
                  <h4 className="transaction-title">
                    {transaction.description?.replace(/\b\w/g, (c) =>
                      c.toUpperCase(),
                    )}
                  </h4>

                  <div className="transaction-subtitle">
                    <span>{transaction.category || "General"}</span>

                    <span>•</span>

                    <span>{formatDate(transaction.date)}</span>

                    <span
                      className={`transaction-badge ${
                        transaction.type === "income" ? "income" : "expense"
                      }`}
                    >
                      {transaction.type}
                    </span>
                  </div>
                </div>
              </div>

              <div
                className={`transaction-amount ${
                  transaction.type === "income" ? "income" : "expense"
                }`}
              >
                {transaction.type === "income" ? "+" : "-"} ₹
                {transaction.amount.toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </div>

      {transactions.length > limit && onViewAll && (
        <div style={{ marginTop: "12px", textAlign: "center" }}>
          <button
            onClick={onViewAll}
            style={{
              background: "none",
              border: "none",
              color: "var(--text-muted)",
              cursor: "pointer",
              fontSize: "12px",
              textDecoration: "underline",
            }}
          >
            View All Transactions
          </button>
        </div>
      )}
    </section>
  );
}
