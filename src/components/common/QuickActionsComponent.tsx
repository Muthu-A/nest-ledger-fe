import { Plus, Minus, Target, FileText } from "lucide-react";

interface QuickAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  color: string;
  onClick: () => void;
}

interface QuickActionsComponentProps {
  onAddIncome: () => void;
  onAddExpense: () => void;
  onAddGoal: () => void;
  onAddBill: () => void;
}

export default function QuickActionsComponent({
  onAddIncome,
  onAddExpense,
  onAddGoal,
  onAddBill,
}: QuickActionsComponentProps) {
  const actions: QuickAction[] = [
    {
      id: "add-income",
      label: "Add Income",
      icon: <Plus size={24} />,
      color: "#22C55E",
      onClick: onAddIncome,
    },
    {
      id: "add-expense",
      label: "Add Expense",
      icon: <Minus size={24} />,
      color: "#EF4444",
      onClick: onAddExpense,
    },
    {
      id: "add-goal",
      label: "Add Goal",
      icon: <Target size={24} />,
      color: "#3B82F6",
      onClick: onAddGoal,
    },
    {
      id: "add-bill",
      label: "Add Bill",
      icon: <FileText size={24} />,
      color: "#F59E0B",
      onClick: onAddBill,
    },
  ];

  return (
    <section className="panel quick-actions-panel">
      <div className="section-header">
        <h3 style={{ color: "var(--ink)" }}>Quick Actions</h3>
      </div>

      <div className="quick-actions-grid">
        {actions.map((action) => (
          <button
            key={action.id}
            onClick={action.onClick}
            className="quick-action-btn"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              padding: "16px",
              borderRadius: "12px",
              border: "none",
              background: `${action.color}15`,
              cursor: "pointer",
              transition: "all 0.3s ease",
              minHeight: "100px",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = `${action.color}25`;
              (e.currentTarget as HTMLElement).style.transform = "scale(1.05)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = `${action.color}15`;
              (e.currentTarget as HTMLElement).style.transform = "scale(1)";
            }}
          >
            <div style={{ color: action.color }}>{action.icon}</div>
            <span
              style={{
                color: "var(--ink)",
                fontSize: "13px",
                fontWeight: "500",
                textAlign: "center",
              }}
            >
              {action.label}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
