import "./income.css";
import { useEffect, useMemo, useState } from "react";
import {
  Pencil,
  Trash2,
  CalendarDays,
  PiggyBank,
  CreditCard,
  DollarSign,
  ShieldCheck,
  Briefcase,
  Landmark,
  Gift,
  Coins,
  TrendingUp,
  Wallet,
  CircleDollarSign,
  Laptop,
} from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import IncomeForm from "./IncomeForm";
import Modal from "../../components/common/Modal";
import DonutChart from "../../components/common/DonutChart";
import IncomeVsExpensesChart from "../../components/common/IncomeVsExpensesChart";
import { useIncome } from "../../hooks/useIncome";
import {
  incomeService,
  type IncomeResponse,
} from "../../services/incomeService";
import { useMonth } from "../../context/MonthContext";
import { getBusinessPeriod } from "../../utils/reportingPeriod";
import { formatDate } from "../../utils/helpers";
import type { Income } from "../../types/income";
import { useRealtime } from "../../context/RealtimeContext";
import SummaryCardsGrid from "../../components/common/SummaryCardsGrid";
import useMonthlyExpenses from "../../hooks/useMonthlyExpenses";
import DashboardSkeleton from "../Dashboard/DashboardSkeleton";
import useAuth from "../../hooks/useAuth";
import EmptyStateCard from "../../components/common/EmptyStateCard";
import { useTranslation } from "react-i18next";

const getIncomeSourceIcon = (source: string) => {
  const value = source.toLowerCase();

  if (value.includes("salary")) return <Briefcase size={16} color="#068033" />;

  if (value.includes("business")) return <Landmark size={16} color="#2563EB" />;

  if (value.includes("freelance")) return <Laptop size={16} color="#8B5CF6" />;

  if (value.includes("bonus")) return <Gift size={16} color="#F59E0B" />;

  if (value.includes("investment"))
    return <TrendingUp size={16} color="#06B6D4" />;

  if (value.includes("interest")) return <Coins size={16} color="#F97316" />;

  if (value.includes("saving")) return <PiggyBank size={16} color="#EC4899" />;

  return <CircleDollarSign size={16} color="#16A34A" />;
};

export default function IncomePage() {
  const { t } = useTranslation();
  const auth = useAuth();
  const { backendIncome, loading, reloadIncome } = useIncome();
  const { incomes: realtimeIncomes } = useRealtime();
  const isOwner = auth.user?.id === auth.family?.ownerId;
  const { month, setMonth } = useMonth();
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [stats, setStats] = useState({
    totalIncome: 0,
    averageIncome: 0,
    highestIncome: 0,
    incomeSourcesCount: 0,
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editIncome, setEditIncome] = useState<Income | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isSavingIncome, setIsSavingIncome] = useState(false);
  const [isDeletingIncome, setIsDeletingIncome] = useState(false);
  const [selectedYear, setSelectedYear] = useState<string>(
    getBusinessPeriod().year,
  );
  const monthlyExpensesQuery = useMonthlyExpenses(selectedYear);

  const chartData =
    monthlyExpensesQuery.data &&
    Array.isArray((monthlyExpensesQuery.data as any).monthlyExpenses)
      ? (monthlyExpensesQuery.data as any).monthlyExpenses.map((item: any) => ({
          month: item.month,
          income: item.income || 0,
          expenses: item.expenses,
          savings: item.savings,
        }))
      : [];

  // Process backend income response
  useEffect(() => {
    const response = backendIncome as any as IncomeResponse;
    if (!response || !response.incomes) return;

    const enrichedIncomes = response.incomes.map((item) => ({
      ...item,
      id: item.id || (item as any)._id,
    }));

    setIncomes(enrichedIncomes);
    if (response.stats) {
      setStats({
        totalIncome: response.stats.totalIncome || 0,
        averageIncome: response.stats.averageIncome || 0,
        highestIncome: response.stats.highestIncome || 0,
        incomeSourcesCount: response.stats.incomeSourcesCount || 0,
      });
    }
  }, [backendIncome]);

  // Refresh when realtime incomes arrive
  useEffect(() => {
    if (!realtimeIncomes) return;
    let active = true;

    (async () => {
      try {
        const data = (await incomeService.getAll(
          month,
        )) as any as IncomeResponse;
        if (!active) return;
        const enriched =
          data.incomes?.map((item) => ({
            ...item,
            id: item.id || (item as any)._id,
          })) || [];
        setIncomes(enriched);
        if (data.stats) {
          setStats({
            totalIncome: data.stats.totalIncome || 0,
            averageIncome: data.stats.averageIncome || 0,
            highestIncome: data.stats.highestIncome || 0,
            incomeSourcesCount: data.stats.incomeSourcesCount || 0,
          });
        }
      } catch {
        // ignore
      }
    })();

    return () => {
      active = false;
    };
  }, [realtimeIncomes, month]);

  const sourceBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    incomes.forEach((item) => {
      map[item.source] = (map[item.source] || 0) + item.amount;
    });
    return Object.entries(map).map(([name, amount]) => ({
      name,
      amount,
      value: amount,
      percentage:
        stats.totalIncome > 0
          ? Math.round((amount / stats.totalIncome) * 100)
          : 0,
    }));
  }, [incomes, stats.totalIncome]);

  async function handleCreate(income: any) {
    setIsSavingIncome(true);
    try {
      const createdIncome = await incomeService.create(income);
      setIncomes((current) => [createdIncome, ...current]);
      setIsModalOpen(false);
    } catch {
      setIncomes((current) => [
        {
          id: `${Date.now()}`,
          source: income.source,
          amount: income.amount,
          date: income.date,
          createdBy: income.createdBy,
          notes: income.notes,
        },
        ...current,
      ]);
    } finally {
      setIsSavingIncome(false);
    }
  }

  async function handleDelete(id: string) {
    setIsDeletingIncome(true);
    try {
      await incomeService.delete(id);
      await reloadIncome();
      setDeleteId(null);
    } catch {
      // ignore
    } finally {
      setIsDeletingIncome(false);
    }
  }

  async function handleEdit(id: string, updated: Partial<Income>) {
    setIsSavingIncome(true);
    try {
      const updatedIncome = await incomeService.update(id, updated);
      setIncomes((current) =>
        current.map((i) => (i.id === id ? updatedIncome : i)),
      );
      setEditIncome(null);
    } catch {
      // ignore
    } finally {
      setIsSavingIncome(false);
    }
  }

  const formatCurrency = (value: number) => {
    if (!value && value !== 0) return "—";
    return `₹${value.toLocaleString()}`;
  };

  const summaryData: any[] = [
    {
      icon: <ShieldCheck size={22} />,
      label: t("dashboard.totalIncome"),
      value: formatCurrency(stats.totalIncome),
      badge: t("dashboard.overall"),
      variant: "income",
      description: t("budget.thisMonth"),
    },
    {
      icon: <DollarSign size={22} />,
      label: t("income.averageIncome"),
      value: formatCurrency(stats.averageIncome),
      badge: t("dashboard.monthly"),
      comparison: t("reports.vsLastMonth"),
      variant: "savings",
      description: t("budget.thisMonth"),
    },
    {
      icon: <CreditCard size={22} />,
      label: t("income.highestIncome"),
      value: formatCurrency(stats.highestIncome),
      badge: t("dashboard.monthly"),
      comparison: t("reports.vsLastMonth"),
      variant: "balance",
      description: t("budget.thisMonth"),
    },
    {
      icon: <PiggyBank size={22} />,
      label: t("income.incomeSources"),
      value: stats.incomeSourcesCount,
      badge: t("dashboard.monthly"),
      variant: "expense",
      description: t("budget.thisMonth"),
    },
  ];

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <section className="page income-page">
      <div className="page-header">
        <div>
          <p style={{ color: "var(--text)" }} className="eyebrow">{t("income.title")}</p>
          <h1 style={{ color: "var(--ink)" }}>{t("income.salaryAndSources")}</h1>
        </div>
        <div className="page-header-actions income-header-actions">
          <div className="month-selector">
            <div className="month-picker-wrapper">
              <CalendarDays className="month-picker-icon" size={18} />
              <DatePicker
                selected={month ? new Date(`${month}-01`) : new Date()}
                onChange={(date: any) => {
                  if (!date) return;
                  const year = date.getFullYear();
                  const monthValue = String(date.getMonth() + 1).padStart(
                    2,
                    "0",
                  );
                  setMonth(`${year}-${monthValue}`);
                }}
                showMonthYearPicker
                dateFormat="MMMM yyyy"
                className="month-picker"
              />
            </div>
          </div>
          <button
            type="button"
            className="button primary"
            onClick={() => setIsModalOpen(true)}
          >
            {t("income.addIncomeButton")}
          </button>
        </div>
      </div>

      <SummaryCardsGrid summaryData={summaryData} />
      <div className="dashboard-panels" style={{ marginTop:'-25px'}}>
        <IncomeVsExpensesChart
          title={t("income.incomeBreakdown")}
          variant="income-transaction"
          data={chartData}
          selectedYear={selectedYear}
          onYearChange={(year) => setSelectedYear(year)}
          isLoading={loading}
        />

        <DonutChart
          data={sourceBreakdown}
          totalExpenses={stats.totalIncome}
          title={t("income.incomeBySource")}
          isLoading={loading}
        />
      </div>

      <section className="income-table-panel">
        <div className="section-header">
          <h3 style={{ color: "var(--ink)" }}>{t("income.incomeEntries")}</h3>
          {/* <span className="section-subtitle" style={{ color: "var(--ink)" }}>
            Showing latest {incomes.length} record(s)
          </span> */}
        </div>

        {incomes.length === 0 ? (
          <EmptyStateCard variant='income' showButton={false} desMarginTop={10}/>
        ) : (
          <div className="income-table-wrapper">
            <table className="income-table">
              <thead>
                <tr>
                  <th style={{ color: "var(--ink)" }}>{t("income.date")}</th>
                  <th style={{ color: "var(--ink)" }}>{t("income.source")}</th>
                  <th style={{ color: "var(--ink)" }}>{t("income.amount")}</th>
                  <th style={{ color: "var(--ink)" }}>{t("income.member")}</th>
                  <th style={{ color: "var(--ink)" }}>{t("income.notes")}</th>
                  <th style={{ color: "var(--ink)" }}>{t("income.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {incomes &&
                  incomes?.length > 0 &&
                  incomes?.map((income) => {
                    const currentUser =
                      income?.createdBy?._id === auth?.user?.id;
                    const isHaveActions = isOwner ? true : currentUser;
                    return (
                      <tr key={income.id}>
                        <td>{formatDate(income.date)}</td>
                        <td>
                          {" "}
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                            }}
                          >
                            {getIncomeSourceIcon(income.source)}

                            <span>{income.source}</span>
                          </div>
                        </td>
                        <td style={{ color: "#0cd757" }}>
                          {formatCurrency(income.amount)}
                        </td>
                        <td>{income?.createdBy?.name || "—"}</td>
                        <td>{income.notes || "—"}</td>
                        <td className="income-actions-cell">
                          <div
                            title="Edit"
                            style={{
                              color: isHaveActions ? "blue" : "gray",
                              cursor: isHaveActions ? "pointer" : "not-allowed",
                            }}
                            onClick={() => {
                              if (isHaveActions) setEditIncome(income);
                            }}
                          >
                            <Pencil size={18} />
                          </div>
                          <div
                            title="Delete"
                            style={{
                              color: isHaveActions ? "red" : "gray",
                              cursor: isHaveActions ? "pointer" : "not-allowed",
                            }}
                            onClick={() => {
                              if (isHaveActions) setDeleteId(income.id);
                            }}
                          >
                            <Trash2 size={18} />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {isModalOpen && (
        <Modal title={t("income.addIncomeModal")} onClose={() => !isSavingIncome && setIsModalOpen(false)}>
          <IncomeForm
            onCreate={(income) => handleCreate(income)}
            onClose={() => !isSavingIncome && setIsModalOpen(false)}
            loading={isSavingIncome}
          />
        </Modal>
      )}
      {editIncome && (
        <Modal title={t("income.editIncomeModal")} onClose={() => !isSavingIncome && setEditIncome(null)}>
          <IncomeForm
            onCreate={(income) => handleEdit(editIncome.id, income)}
            onClose={() => !isSavingIncome && setEditIncome(null)}
            initialValues={editIncome}
            loading={isSavingIncome}
          />
        </Modal>
      )}
      {deleteId && (
        <Modal title={t("income.deleteIncomeQuestion")} onClose={() => !isDeletingIncome && setDeleteId(null)}>
          <div
            style={{
              color: "var(--ink)",
              marginBottom: 16,
              textAlign: "center",
            }}
          >
            {t("income.deleteIncomeDescription")} <br />
            <strong>{t("income.deleteIncomeWarning")}</strong>
          </div>
          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <button
              className="button secondary"
              style={{ color: "var(--ink)" }}
              onClick={() => !isDeletingIncome && setDeleteId(null)}
              disabled={isDeletingIncome}
            >
              {t("income.cancel")}
            </button>
            <button
              className="button danger"
              style={{ backgroundColor: "red" }}
              onClick={() => handleDelete(deleteId)}
              disabled={isDeletingIncome}
            >
              {isDeletingIncome ? t("common.loading") : t("income.confirmDelete")}
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}
