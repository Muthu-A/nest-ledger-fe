import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import EmptyStateCard from "./EmptyStateCard";

interface ExpenseBreakdownItem {
  name: string;
  value: number;
  percentage: number;
  amount: number;
  category?:string
}

interface DonutChartProps {
  data: ExpenseBreakdownItem[];
  totalExpenses: number;
  title?: string;
  isLoading?: boolean;
  marginTop?: string;
  className?:string;
  noDataVariant?: "expenses" | "income" | "transactions" | "savings" | "balance" | "budget" | "investments" | "loans" | "insurance" | "taxes" | "billsCategory" | "miscellaneous" | "bills";
  noDataTitle?: string;
  noDataDescription?: string;
}

const COLORS = [
  "#22C55E", // Home - Green
  "#EF4444", // Food - Red
  "#3B82F6", // Transport - Blue
  "#F59E0B", // Utilities - Amber
  "#8B5CF6", // Health - Purple
  "#06B6D4", // Entertainment - Cyan
  "#6B7280", // Other - Gray
];

import { CompactErrorBoundary } from './ErrorBoundary'

function InnerDonutChart({
  data,
  totalExpenses,
  title = "Expense Breakdown",
  isLoading = false,
  marginTop = "0px",
  className = "",
  noDataVariant = "expenses",
  noDataTitle,
  noDataDescription
}: DonutChartProps) {
  if (isLoading) {
    return (
      <section className={`donut-chart-panel ${className}`} style={{marginTop:marginTop}}>
        <div className="section-header">
          <h3 style={{ color: "var(--ink)" }}>{title}</h3>
        </div>
        <div style={{ height: "300px", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="skeleton" style={{ width: "100%", height: "100%" }} />
        </div>
      </section>
    );
  }

  if (data.length === 0) {
    return (
      <section className={`donut-chart-panel ${className}`} style={{marginTop:marginTop}}>
        <div className="section-header">
          <h3 style={{ color: "var(--ink)" }}>{title}</h3>
        </div>
       <EmptyStateCard variant={noDataVariant} showButton={false} title={noDataTitle} description={noDataDescription}/>
      </section>
    );
  }

  return (
    <section className={`donut-chart-panel ${className}`} style={{marginTop:marginTop}}>
      <div className="section-header">
        <h3 style={{ color: "var(--ink)" }}>{title}</h3>
      </div>

      <div className="donut-chart-container">
        <div className="chart-area">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={2}
                dataKey="value"
              >
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => `₹${(value as number).toLocaleString()}`}
                contentStyle={{
                  background: "#fff5ef",
                  border: "1px solid rgba(200, 85, 61, 0.16)",
                  borderRadius: "8px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="center-text">
            <p className="total-label">Total</p>
            <p className="total-value" style={{fontSize:'16px'}}>₹{totalExpenses.toLocaleString()}</p>
          </div>
        </div>

        <div className="breakdown-table">
          {data.map((item, index) => (
            <div key={item.name} className="breakdown-row">
              <div className="breakdown-item">
                <div
                  className="color-dot"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="item-name" style={{fontSize:'16px'}}>{item?.name?.replace(/\b\w/g, (c) => c.toUpperCase()) ||item?.category?.replace(/\b\w/g, (c) => c.toUpperCase())}</span>
              </div>
              <div className="breakdown-values">
                <span className="amount" style={{fontSize:'16px'}}>₹{item.amount.toLocaleString()}</span>
                <span className="percentage" style={{fontSize:'16px'}}>{item.percentage}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function DonutChart(props: DonutChartProps) {
  return (
    <CompactErrorBoundary pageName={props.title ?? 'Chart'}>
      <InnerDonutChart {...props} />
    </CompactErrorBoundary>
  )
}
