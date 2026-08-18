import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import EmptyStateCard from "../../components/common/EmptyStateCard";

interface BudgetItem {
  id: number;
  category: string;
  icon: ReactNode;
  budget: number;
  spent: number;
  remaining: number;
  progress: number;
}

export default function BudgetOverview({ data }: { data: BudgetItem[] }) {
  const { t } = useTranslation();

  return (
    <section className="budget-expense-panel">
      <div className="budget-header">
        <h3 style={{ color: "var(--text)" }}>{t("budget.budgetOverview")}</h3>
      </div>

      <div className="budget-table-container">
        {data?.length === 0 ? (
          <EmptyStateCard variant='budget' showButton={false}/>
        ) : (
          <div className="budget-table">
            <div
              className="budget-table-header"
              style={{ marginTop: "20px", marginLeft: "60px" }}
            >
              <div></div>

              <div className="header-title">{t("budget.title")}</div>
              <div className="header-title">{t("budget.spent")}</div>
              <div className="header-title">{t("budget.remaining")}</div>
              <div></div>
            </div>

            {data &&
              data?.length > 0 &&
              data?.map((item) => {
                const spentPercent = item.progress;

                return (
                  <div className="budget-row" key={item.id}>
                    <div className="category">
                      <div className="category-icon">{item.icon}</div>
                      <span>{item.category}</span>
                    </div>

                    <div className="amount">
                      ₹{item.budget.toLocaleString()}
                    </div>

                    <div className="amount">₹{item.spent.toLocaleString()}</div>

                    <div className="amount">
                      ₹{item.remaining.toLocaleString()}
                    </div>

                    <div
                      className={`badge ${spentPercent > 80 ? "warning" : "success"}`}
                      style={{ color: spentPercent > 100 ? "red" : "#fff" }}
                    >
                      {Math.round(spentPercent)}%
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </section>
  );
}
