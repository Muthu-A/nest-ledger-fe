import { useCallback, useEffect, useRef, useState } from "react";
import { expenseService } from "../services/expenseService";
import { useMonth } from "../context/MonthContext";
import type { Expense } from "../types/expense";

export function useExpenses(): {
  backendExpenses: Expense[];
  loading: boolean;
  expenseDashboardData: any;
  reloadExpenses: () => Promise<void>
} {
  const [backendExpenses, setExpenses] = useState<Expense[]>([]);
  const [expenseDashboardData, setExpenseDashboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const { month } = useMonth();
  const activeRef = useRef(true);
  const loadExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const data = await expenseService.getAll(month);
      const expenseDasboard: any =
        await expenseService.getExpenseDashboard(month);

      if (activeRef.current) {
        setExpenseDashboard(expenseDasboard);
        setExpenses(data);
      }
    } catch {
      if (activeRef.current) {
        setExpenses([]);
      }
    } finally {
      if (activeRef.current) setLoading(false);
    }
  }, [month]);

  useEffect(() => {
    activeRef.current = true;

    loadExpenses();

    return () => {
      activeRef.current = false;
    };
  }, [loadExpenses]);

  return { loading, backendExpenses, expenseDashboardData, reloadExpenses: loadExpenses };
}
