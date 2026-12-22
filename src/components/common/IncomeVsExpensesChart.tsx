import { useState } from "react";
import DatePicker from "react-datepicker";
import { CalendarDays } from "lucide-react";
import {
  ComposedChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  Line,
} from "recharts";
import EmptyStateCard from "./EmptyStateCard";
import { resolveBusinessYear } from "../../utils/reportingPeriod";

export interface IncomeExpenseData {
  month: string;
  income?: number;
  expenses?: number;
  savings?: number;
  amount?: number;
}

interface IncomeExpenseChartProps {
  title?: string;
  subtitle?: string;
  data: IncomeExpenseData[];
  height?: number;
  selectedYear?: string;
  onYearChange?: (year: string) => void;
  isLoading?: boolean;
  variant?: "income-expense" | "income-transaction" | "expense" | "investment";
}

import { CompactErrorBoundary } from './ErrorBoundary'

function InnerIncomeExpenseChart({
  data,
  title = "Income vs Expenses",
  height = 320,
  selectedYear,
  onYearChange,
  variant = "income-expense",
}: IncomeExpenseChartProps) {
  const [localYear, setLocalYear] = useState<string | undefined>(selectedYear);

  const currentYear =
    resolveBusinessYear(selectedYear || localYear);
  const handleYearChange = (date: Date | null) => {
    if (!date) return;
    const y = String(date.getFullYear());
    setLocalYear(y);
    if (onYearChange) onYearChange(y);
  };
  // Ensure chart always shows 12 months for the selected year.
  const year = currentYear;
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const monthsFull = monthNames.map((m, idx) => ({
    key: `${year}-${String(idx + 1).padStart(2, "0")}`,
    label: m,
  }));

  const chartDataFilled = monthsFull.map((m) => {
    const found = data.find((d) => {
      if (!d || !d.month) return false;
      const dm = String(d.month);
      // if incoming month is YYYY-MM or YYYY-MM-DD
      if (/^\d{4}-\d{2}/.test(dm)) return dm.slice(0, 7) === m.key;
      // match month name/abbr like "Jan", "January"
      const dmLower = dm.toLowerCase();
      const labelLower = m.label.toLowerCase();
      return dmLower.startsWith(labelLower) || dmLower === labelLower;
    });

    return {
      month: m.label,
      income: found?.income ?? 0,
      expenses: found?.expenses ?? 0,
      savings: found?.savings ?? 0,
      amount: found?.amount ?? 0,
    };
  });

  // width per month in px; will enable horizontal scroll if viewport is smaller
  const monthPx = 80;
  const chartWidth = Math.max(12 * monthPx, chartDataFilled.length * monthPx);
  return (
    <section className="income-expense-panel">
      <div className="section-header">
        <h3 style={{ color: "var(--ink)" }}>{title}</h3>
        <div className="month-selector">
          <div className="year-picker-wrapper">
            <CalendarDays className="month-picker-icon" size={16} />
            <DatePicker
              selected={new Date(`${currentYear}-01-01`)}
              onChange={handleYearChange}
              showYearPicker
              dateFormat="yyyy"
              className="month-picker"
            />
          </div>
        </div>
      </div>
      {chartDataFilled.length === 0 ? (
        <EmptyStateCard variant="income" />
      ) : variant === "income-expense" ? (
        <div style={{ overflowX: "auto" }}>
          <div style={{ minWidth: chartWidth }}>
            <ComposedChart
              width={chartWidth}
              height={height}
              data={chartDataFilled}
              margin={{
                top: 10,
                right: 20,
                left: 10,
                bottom: 0,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e5e7eb"
              />

              <XAxis
                dataKey="month"
                tick={{ fontSize: 13 }}
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                tickFormatter={(value) => `₹${value / 1000}k`}
                tickLine={false}
                axisLine={false}
              />

              <Tooltip
                formatter={(value) =>
                  `₹${Number(value ?? 0).toLocaleString("en-IN")}`
                }
              />

              <Legend />

              <Bar
                dataKey="income"
                fill="#22c55e"
                radius={[8, 8, 0, 0]}
                barSize={14}
                name="Income"
              />
              <Bar
                dataKey="savings"
                fill="#f4bb7f"
                radius={[8, 8, 0, 0]}
                barSize={14}
                name="Savings"
              />

              <Bar
                dataKey="expenses"
                fill="#ef4444"
                radius={[8, 8, 0, 0]}
                barSize={14}
                name="Expenses"
              />
            </ComposedChart>
          </div>
        </div>
      ) : variant === "expense" ? (
        <div style={{ overflowX: "auto" }}>
          <div style={{ minWidth: chartWidth }}>
            <ComposedChart
              width={chartWidth}
              height={height}
              data={chartDataFilled}
              margin={{
                top: 10,
                right: 20,
                left: 10,
                bottom: 0,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e5e7eb"
              />

              <XAxis
                dataKey="month"
                tick={{ fontSize: 13 }}
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                tickFormatter={(value) => `₹${value / 1000}k`}
                tickLine={false}
                axisLine={false}
              />

              <Tooltip
                formatter={(value) =>
                  `₹${Number(value ?? 0).toLocaleString("en-IN")}`
                }
              />

              <Bar
                dataKey="expenses"
                fill="#ef4444"
                radius={[8, 8, 0, 0]}
                barSize={14}
                name="Expenses"
              />
            </ComposedChart>
          </div>
        </div>
      ) : variant === "investment" ? (
        <div style={{ overflowX: "auto" }}>
          <div style={{ minWidth: chartWidth }}>
            <ComposedChart
              width={chartWidth}
              height={height}
              data={chartDataFilled}
              margin={{
                top: 10,
                right: 20,
                left: 10,
                bottom: 0,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e5e7eb"
              />

              <XAxis
                dataKey="month"
                tick={{ fontSize: 13 }}
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                tickFormatter={(value) => `₹${value / 1000}k`}
                tickLine={false}
                axisLine={false}
              />

              <Tooltip
                formatter={(value) =>
                  `₹${Number(value ?? 0).toLocaleString("en-IN")}`
                }
              />

              <Line
                type="monotone"
                dataKey="amount"
                stroke="#22c55e"
                strokeWidth={3}
                dot={{
                  r: 5,
                  fill: "#22c55e",
                }}
                activeDot={{
                  r: 7,
                }}
                name="Amount"
              />
            </ComposedChart>
          </div>
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <div style={{ minWidth: chartWidth }}>
            <ComposedChart
              width={chartWidth}
              height={height}
              data={chartDataFilled}
              margin={{
                top: 10,
                right: 20,
                left: 10,
                bottom: 0,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e5e7eb"
              />

              <XAxis
                dataKey="month"
                tick={{ fontSize: 13 }}
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                tickFormatter={(value) => `₹${value / 1000}k`}
                tickLine={false}
                axisLine={false}
              />

              <Tooltip
                formatter={(value) =>
                  `₹${Number(value ?? 0).toLocaleString("en-IN")}`
                }
              />

              <Bar
                dataKey="income"
                fill="#22c55e"
                radius={[8, 8, 0, 0]}
                barSize={14}
                name="Income"
              />

              <Line
                type="monotone"
                dataKey="expenses"
                stroke="#ef4444"
                strokeWidth={3}
                dot={{
                  r: 5,
                  fill: "#ef4444",
                }}
                activeDot={{
                  r: 7,
                }}
                name="Expenses"
              />

              <Line
                type="monotone"
                dataKey="savings"
                stroke="#f4bb7f"
                strokeWidth={3}
                dot={{
                  r: 5,
                  fill: "#f4bb7f",
                }}
                activeDot={{
                  r: 7,
                }}
                name="Savings"
              />
            </ComposedChart>
          </div>
        </div>
      )}
    </section>
  );
}

export default function IncomeExpenseChart(props: IncomeExpenseChartProps) {
  return (
    <CompactErrorBoundary pageName={props.title ?? 'Chart'}>
      <InnerIncomeExpenseChart {...props} />
    </CompactErrorBoundary>
  )
}
