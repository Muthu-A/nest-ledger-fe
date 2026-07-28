import DonutChart from "./DonutChart";
import type { BillCategoryBreakdown } from "../../types/bill";

interface BillSummaryChartProps {
  data: BillCategoryBreakdown[];
  total: number;
}

export default function BillSummaryChart({
  data,
  total,
}: BillSummaryChartProps) {
  const formattedData = data.map((item: any) => ({
    name: item.name ?? item.category,
    value: item.value ?? item.amount,
    amount: item.amount ?? item.value,
    percentage: item.percentage,
  }));
  return (
    <DonutChart
      data={formattedData}
      noDataVariant="billsCategory"
      totalExpenses={total}
      title="Bill category breakdown"
    />
  );
}
