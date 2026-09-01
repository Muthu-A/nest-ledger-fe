import { useEffect, useMemo, useRef, useState } from "react";
import ExpenseForm from "./ExpenseForm";
import LoanForm from "./LoanForm";
import RepaymentForm from "./RepaymentForm";
import Modal from "../../components/common/Modal";
import { useExpenses } from "../../hooks/useExpenses";
import { useIncome } from "../../hooks/useIncome";
import { formatCurrency } from "../../utils/currency";
import { categories } from "../../constants/categories";
import { Mic, Plus, CalendarDays, Eye, Trash2 } from "lucide-react";
import RepaymentHistoryDrawer from "../../components/loans/RepaymentHistoryDrawer";
import {
  expenseService,
  type ExpenseCreatePayload,
} from "../../services/expenseService";
import { useLoans } from "../../hooks/useLoans";
import { loanService } from "../../services/loanService";
import type { Expense } from "../../types/expense";
import type {
  Loan,
  LoanCreatePayload,
  LoanRepaymentPayload,
} from "../../types/loan";
import ExpensePageSkeleton from "./ExpensePageSkeleton";
import Button from "../../components/common/Button";
import { Wallet, Receipt, TrendingUp, ReceiptText } from "lucide-react";
import SummaryCardsGrid from "../../components/common/SummaryCardsGrid";
import IncomeVsExpensesChart from "../../components/common/IncomeVsExpensesChart";
import DonutChart from "../../components/common/DonutChart";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useMonth } from "../../context/MonthContext";
import { useTranslation } from "react-i18next";

/* ---------- category meta (emoji + tint class) ---------- */
const CATEGORY_META: Record<string, { emoji: string; tint: string }> = {
  food: { emoji: "🍔", tint: "tint-food" },
  grocery: { emoji: "🛒", tint: "tint-grocery" },
  rent: { emoji: "🏠", tint: "tint-rent" },
  bill: { emoji: "💡", tint: "tint-bill" },
  travel: { emoji: "✈️", tint: "tint-travel" },
  petrol: { emoji: "⛽", tint: "tint-travel" },
  fuel: { emoji: "⛽", tint: "tint-travel" },
  shopping: { emoji: "🛍️", tint: "tint-shopping" },
  medical: { emoji: "💊", tint: "tint-medical" },
  health: { emoji: "💊", tint: "tint-medical" },
  kid: { emoji: "🧸", tint: "tint-kids" },
  school: { emoji: "✏️", tint: "tint-kids" },
  movie: { emoji: "🎬", tint: "tint-fun" },
  recharge: { emoji: "📱", tint: "tint-bill" },
  salary: { emoji: "💼", tint: "tint-income" },
};

function getMeta(label: string) {
  const v = label?.toLowerCase();
  for (const key of Object.keys(CATEGORY_META)) {
    if (v?.includes(key)) return CATEGORY_META[key];
  }
  return { emoji: "🌿", tint: "tint-default" };
}

/* ---------- date grouping helpers ---------- */
function dayKey(d: string | Date) {
  const date = new Date(d);
  return date.toISOString().slice(0, 10);
}
function dayLabel(d: string | Date, t: any) {
  const date = new Date(d);
  const today = new Date();
  const yest = new Date();
  yest.setDate(today.getDate() - 1);
  if (dayKey(date) === dayKey(today)) return t("common.today") || "Today";
  if (dayKey(date) === dayKey(yest)) return t("common.yesterday") || "Yesterday";
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export default function ExpensePage() {
  const { t } = useTranslation();
  const { backendExpenses, expenseDashboardData, reloadExpenses, loading } =
    useExpenses();
  const { backendIncome, loading: incomeLoading }: any = useIncome();
  const { month, setMonth } = useMonth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"expense" | "loan">("expense");
  const [loanPage, setLoanPage] = useState(1);
  const [loanTypeFilter, setLoanTypeFilter] = useState<
    "all" | "lent" | "borrowed"
  >("all");
  const [isLoanModalOpen, setIsLoanModalOpen] = useState(false);
  const [isRepaymentModalOpen, setIsRepaymentModalOpen] = useState(false);
  const [selectedLoanForRepayment, setSelectedLoanForRepayment] =
    useState<Loan | null>(null);
  const [loanActionError, setLoanActionError] = useState<string | null>(null);
  const [isRepaymentHistoryOpen, setIsRepaymentHistoryOpen] = useState(false);
  const [repayments, setRepayments] = useState<any[] | null>(null);
  const [repaymentsLoading, setRepaymentsLoading] = useState(false);
  const [loanSubmitLoading, setLoanSubmitLoading] = useState(false);
  const [repaymentLoading, setRepaymentLoading] = useState(false);
  const [loanForm, setLoanForm] = useState<{
    type: "lent" | "borrowed";
    personName: string;
    amount: string;
    dueDate: string;
    notes: string;
  }>({ type: "lent", personName: "", amount: "", dueDate: "", notes: "" });
  const [repaymentForm, setRepaymentForm] = useState<{
    amount: string;
    date: string;
    notes: string;
  }>({ amount: "", date: "", notes: "" });

  const {
    loans,
    summary: loanSummary,
    pagination: loanPagination,
    loading: loanLoading,
    reloadLoans,
  } = useLoans(loanPage);

  const visibleLoans =
    loanTypeFilter === "all"
      ? loans
      : loans.filter((loan) => loan.type === loanTypeFilter);

  useEffect(() => {
    setExpenses(backendExpenses);
  }, [backendExpenses]);

  useEffect(() => {
    if (backendIncome?.incomes?.length > 0) {
      setActionError(null);
    }
  }, [backendIncome?.incomes?.length]);

  const totalExpenses = useMemo(
    () => expenses.reduce((sum, item) => sum + item.amount, 0),
    [expenses],
  );

  /* group by day, newest first */
  const grouped = useMemo(() => {
    const map = new Map<string, Expense[]>();
    [...expenses]
      .sort((a, b) => +new Date(b.date) - +new Date(a.date))
      .forEach((e) => {
        const k = dayKey(e.date);
        if (!map.has(k)) map.set(k, []);
        map.get(k)!.push(e);
      });
    return Array.from(map.entries()).map(([k, items]) => ({
      key: k,
      label: dayLabel(k, t),
      items,
      total: items.reduce((s, i) => s + i.amount, 0),
    }));
  }, [expenses]);

  /* ---------- voice state (unchanged logic) ---------- */
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [voiceItems, setVoiceItems] = useState<
    Array<{ id: string; subCategory: string; amount: string; date: string }>
  >([]);
  const [voiceTranscript, setVoiceTranscript] = useState("");
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const shouldContinueListeningRef = useRef(false);
  const recognitionRef = useRef<any>(null);
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);

  function handleOpenExpenseModal() {
    if (incomeLoading) return;

    if (backendIncome?.incomes?.length === 0) {
      setActionError(t("expenses.addIncomeRequired"));
      return;
    }

    setActionError(null);
    setIsModalOpen(true);
  }

  function handleStartVoiceExpense() {
    if (incomeLoading) return;

    if (backendIncome?.incomes?.length === 0) {
      setActionError(t("expenses.addIncomeRequiredForVoice"));
      return;
    }

    setActionError(null);
    handleVoiceStart();
  }

  async function handleCreate(expense: ExpenseCreatePayload) {
    setIsSubmitLoading(true);
    try {
      const created = await expenseService.create({
        ...expense,
        category: expense.subCategory,
      });
      await reloadExpenses();
      setExpenses((c) => [created, ...c]);
    } catch {
      setVoiceError("Failed to save expense. Please try again.");
    } finally {
      setIsSubmitLoading(false);
      setIsModalOpen(false);
    }
  }

  async function handleDeleteExpense(expense: Expense) {
    if (!confirm(t("expenses.confirmDeleteExpense", { name: expense.subCategory }))) return;

    try {
      await expenseService.delete(expense._id);
      setExpenses((current) => current.filter((item) => item._id !== expense._id));
      await reloadExpenses();
    } catch (err: any) {
      setActionError(err?.message || "Failed to delete expense. Please try again.");
      setTimeout(() => setActionError(null), 5000);
    }
  }

  function getMatchedCategory(phrase: string) {
    const normalized = phrase?.trim()?.toLowerCase();
    const allItems = categories.flatMap((g) =>
      g.items.map((item) => ({ item, group: g.label })),
    );
    const exact = allItems.find((e) => e.item?.toLowerCase() === normalized);
    const partial = allItems.find(
      (e) =>
        e.item?.toLowerCase()?.includes(normalized) ||
        normalized?.includes(e.item?.toLowerCase()?.trim()),
    );
    const groupMatch = categories.find(
      (g) => g.label?.toLowerCase() === normalized,
    );
    return {
      category:
        exact?.group ??
        partial?.group ??
        groupMatch?.label ??
        categories[0].label,
      subCategory: exact?.item ?? partial?.item ?? phrase.trim(),
    };
  }

  function parseVoiceTranscript(text: string) {
    const normalized = text?.replace(/and/gi, " ")?.replace(/[,.]/g, " ");
    const matches = Array.from(
      normalized?.matchAll(/([a-zA-Z ]+?)\s+(\d+(?:\.\d+)?)/g),
    );
    return matches.map((m, i) => {
      const matched = getMatchedCategory(m[1].trim());
      return {
        id: `voice-${Date.now()}-${i}`,
        subCategory: matched.subCategory,
        amount: m[2],
        date: new Date().toISOString().slice(0, 10),
      };
    });
  }

  function handleVoiceItemChange(
    id: string,
    field: "subCategory" | "amount",
    value: string,
  ) {
    setVoiceItems((c) =>
      c.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    );
  }

  function formatLoanAmount(value: number) {
    return `₹${value?.toLocaleString() ?? 0}`;
  }

  function getLoanStatusClass(status: string) {
    if (status === "settled") return "bg-emerald-100 text-emerald-700";
    if (status === "partial") return "bg-sky-100 text-sky-700";
    return "bg-amber-100 text-amber-700";
  }

  function handleOpenLoanModal() {
    setLoanActionError(null);
    setIsLoanModalOpen(true);
  }

  function handleOpenRepaymentModal(loan: Loan) {
    setSelectedLoanForRepayment(loan);
    setRepaymentForm({
      amount: "",
      date: new Date().toISOString().slice(0, 10),
      notes: "",
    });
    setIsRepaymentModalOpen(true);
  }

  async function handleCreateLoan(loanData?: any) {
    setLoanSubmitLoading(true);
    try {
      const dataToSend = loanData || loanForm;
      await loanService.createLoan({
        type: dataToSend.type,
        personName: dataToSend.personName,
        amount: Number(dataToSend.amount),
        dueDate: dataToSend.dueDate || null,
        notes: dataToSend.notes || null,
      });
      setIsLoanModalOpen(false);
      setLoanForm({
        type: "lent",
        personName: "",
        amount: "",
        dueDate: "",
        notes: "",
      });
      await reloadLoans();
    } catch (error) {
      setLoanActionError("Failed to save loan. Please try again.");
    } finally {
      setLoanSubmitLoading(false);
    }
  }

  async function handleCreateRepayment(repaymentData?: any) {
    if (!selectedLoanForRepayment) return;
    setRepaymentLoading(true);
    try {
      const dataToSend = repaymentData || repaymentForm;
      await loanService.createLoanRepayment(selectedLoanForRepayment._id, {
        amount: Number(dataToSend.amount),
        date: dataToSend.date,
        notes: dataToSend.notes || null,
      });
      setIsRepaymentModalOpen(false);
      setSelectedLoanForRepayment(null);
      await reloadLoans();
    } catch (error) {
      setLoanActionError("Failed to save repayment. Please try again.");
      setTimeout(() => {
        setLoanActionError("");
      }, 6000);
    } finally {
      setRepaymentLoading(false);
    }
  }

  async function handleViewRepayments(loan: Loan) {
    setRepaymentsLoading(true);
    setSelectedLoanForRepayment(loan);
    try {
      const res = await loanService.getLoanRepayments(loan._id);
      setRepayments(Array.isArray(res) ? res : res?.repayments ?? []);
      setIsRepaymentHistoryOpen(true);
    } catch (err: any) {
      setLoanActionError(err?.message || 'Failed to load repayment history.');
    } finally {
      setRepaymentsLoading(false);
    }
  }

  async function handleCloseLoan(loan: Loan) {
    if (!confirm(`Mark loan for ${loan.personName} as closed?`)) return;
    try {
      await loanService.closeLoan(loan._id);
      await reloadLoans();
    } catch (err: any) {
      setLoanActionError(err?.message || 'Failed to close loan.');
      setTimeout(() => setLoanActionError(null), 5000);
    }
  }

  async function handleDeleteLoan(loan: Loan) {
    if (!confirm(`Are you sure you want to delete the loan for ${loan.personName}? This action cannot be undone.`)) return;
    try {
      await loanService.deleteLoan(loan._id);
      await reloadLoans();
    } catch (err: any) {
      setLoanActionError(err?.message || 'Failed to delete loan.');
      setTimeout(() => setLoanActionError(null), 5000);
    }
  }

  async function handleVoiceSubmit() {
    setIsSubmitLoading(true);
    try {
      const created = await Promise.all(
        voiceItems.map((item) =>
          expenseService.create({
            category: item.subCategory,
            subCategory: item.subCategory,
            amount: Number(item.amount),
            date: item.date,
          }),
        ),
      );
      await reloadExpenses();
      setExpenses((c) => [...created, ...c]);
      handleVoiceClose();
    } catch {
      setVoiceError("Failed to save voice expenses. Please try again.");
    } finally {
      setIsSubmitLoading(false);
    }
  }

  function resetVoiceState() {
    setVoiceTranscript("");
    setVoiceError(null);
    setVoiceItems([]);
    setIsListening(false);
    shouldContinueListeningRef.current = false;
    recognitionRef.current = null;
  }

  function handleVoiceClose() {
    recognitionRef.current?.stop?.();
    resetVoiceState();
    setVoiceModalOpen(false);
  }

  function startVoiceRecognition() {
    const SR =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SR) {
      setVoiceError(t("expenses.speechNotSupported"));
      setVoiceModalOpen(true);
      return;
    }
    const recognition = new SR();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.continuous = true;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => {
      setIsListening(true);
      setVoiceError(null);
    };
    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((r: any) => r[0].transcript)
        .join(" ")
        .trim();
      const stop = /\bstop\b/gi.test(transcript);
      const cleaned = transcript?.replace(/\bstop\b/gi, "")?.trim();
      setVoiceTranscript(cleaned);
      const items = parseVoiceTranscript(cleaned);
      setVoiceItems(items);
      if (!items.length) {
        setVoiceError(t("expenses.couldNotUnderstandExpense"));
      }
      if (stop) {
        shouldContinueListeningRef.current = false;
        recognition.stop();
      }
    };
    recognition.onerror = () => {
      setVoiceError(t("expenses.speechFailed"));
      setIsListening(false);
      shouldContinueListeningRef.current = false;
    };
    recognition.onend = () => {
      setIsListening(false);
      if (shouldContinueListeningRef.current) {
        recognitionRef.current = null;
        startVoiceRecognition();
      }
    };
    recognitionRef.current = recognition;
    recognition.start();
  }

  function handleVoiceStart() {
    resetVoiceState();
    setVoiceModalOpen(true);
    shouldContinueListeningRef.current = true;
    startVoiceRecognition();
  }

  const formatCurrency = (value: number) => {
    if (!value && value !== 0) return "—";
    return `₹${value.toLocaleString()}`;
  };
  const summaryDataList: any[] = [
    {
      icon: <Wallet size={22} />,
      label: t("expenses.totalExpenses"),
      value: formatCurrency(expenseDashboardData?.summary?.totalExpenses),
      badge: t("dashboard.monthly"),
      description: t("budget.thisMonth"),
      variant: "income",
      type: "expense",
      percentage: expenseDashboardData?.summary?.expenseChangePercentage,
      compareText: t("reports.vsLastMonth"),
    },
    {
      icon: <Receipt size={22} />,
      label: t("expenses.averageMonthlyExpense"),
      value: formatCurrency(
        expenseDashboardData?.summary?.averageMonthlyExpense,
      ),
      badge: t("dashboard.monthly"),
      description: t("budget.thisMonth"),
      variant: "expense",
      percentage: expenseDashboardData?.summary?.averageChangePercentage,
      compareText: t("reports.vsLastMonth"),
    },
    {
      icon: <TrendingUp size={22} />,
      label: t("expenses.highestExpense"),
      value: formatCurrency(
        expenseDashboardData?.summary?.highestExpense?.amount,
      ),
      badge: t("dashboard.monthly"),
      variant: "savings",
      hideArrow: true,
      description: `${expenseDashboardData?.summary?.highestExpense?.category?.replace(/\b\w/g, (c) => c.toUpperCase())} . ${
        expenseDashboardData?.summary?.highestExpense?.date
          ? new Date(
              expenseDashboardData?.summary?.highestExpense?.date,
            ).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "-"
      } `,
    },
    {
      icon: <ReceiptText size={22} />,
      label: t("auth.total"),
      value: expenseDashboardData?.summary?.totalTransactions,
      badge: t("dashboard.overall"),
      description: t("budget.thisMonth"),
      variant: "balance",
    },
  ];

  const chartData =
    expenseDashboardData?.monthlyTrend &&
    Array.isArray(expenseDashboardData?.monthlyTrend as any)
      ? (expenseDashboardData?.monthlyTrend as any).map((item: any) => ({
          month: item.month,
          expenses: item.expense,
        }))
      : [];

  const expenseBreakdownData =
    expenseDashboardData?.categoryBreakdown?.map((item: any) => ({
      name: item.category,
      value: item.amount,
      percentage: item.percentage,
      amount: item.amount,
    })) || [];

  if (loading) {
    return <ExpensePageSkeleton />;
  }

  return (
    <section className="page expense-page" style={{ marginTop: "10px" }}>
      <div className="page-header flex flex-col gap-4">
        <div className="flex items-center justify-between w-full">
          <div>
            <p style={{ color: "var(--text)" }}>
              {activeTab === "expense" ? t("expenses.title") : t("expenses.loans")}
            </p>
            <h2 style={{ color: "var(--text)" }}>
              {activeTab === "expense"
                ? t("expenses.trackExpenses")
                : t("expenses.manageLoans")}
            </h2>
          </div>
          <div className="flex items-center gap-4">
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
            <div className="hero-actions">
              {activeTab === "expense" ? (
                <>
                  <button
                    type="button"
                    className="button primary"
                    onClick={handleOpenExpenseModal}
                  >
                    <Plus size={16} /> {t("common.add")}
                  </button>
                  <button
                    type="button"
                    className="button primary"
                    onClick={handleStartVoiceExpense}
                  >
                    <Mic size={16} /> {t("expenses.voiceEntry")}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="button primary"
                  onClick={handleOpenLoanModal}
                >
                  <Plus size={16} /> {t("expenses.loans")}
                </button>
              )}
            </div>
          </div>
        </div>
        <div className="w-full">
          <div className="flex items-center gap-2 mt-3 w-full">
            <button
              type="button"
              onClick={() => setActiveTab("expense")}
              className={`flex-1 rounded-full border px-4 py-2 text-sm text-center ${activeTab === "expense" ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-white border-border text-black/70"}`}
            >
              {t("expenses.expenseTab")}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("loan")}
              className={`flex-1 rounded-full border px-4 py-2 text-sm text-center ${activeTab === "loan" ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-white border-border text-black/70"}`}
            >
              {t("expenses.loanTab")}
            </button>
          </div>
        </div>
      </div>

      {activeTab === "expense" && actionError && (
        <div
          style={{
            margin: "18px 0",
            padding: "12px 16px",
            borderRadius: 12,
            background: "#fef2f2",
            color: "#b91c1c",
          }}
        >
          {actionError}
        </div>
      )}
      {activeTab === "loan" && loanActionError && (
        <div
          style={{
            margin: "18px 0",
            padding: "12px 16px",
            borderRadius: 12,
            background: "#fef2f2",
            color: "#b91c1c",
          }}
        >
          {loanActionError}
        </div>
      )}

      {activeTab === "expense" ? (
        <>
          {/* Summary Cards */}
          <div className="summary-grid">
            <SummaryCardsGrid summaryData={summaryDataList} />
          </div>

          <div className="dashboard-panels" style={{ marginTop: "-40px" }}>
            <IncomeVsExpensesChart
              title={t("expenses.overview")}
              variant="expense"
              data={chartData}
              isLoading={loading}
            />

            <DonutChart
              data={expenseBreakdownData}
              totalExpenses={expenseDashboardData?.summary?.totalExpenses}
              title={t("expenses.expenseBreakdown")}
            />
          </div>

          {/* ---------- Date-grouped ledger ---------- */}
          <div className="ledger">
            <h3 style={{ color: "var(--ink)", marginTop: "-20px" }}>
              {t("expenses.expenseEntries")}
            </h3>

            {grouped.length === 0 && (
              <div className="ledger-empty">
                <span>🌱</span>
                <p>{t("expenses.noSpendingYet")}</p>
              </div>
            )}
            {grouped.map((group) => (
              <section key={group.key} className="ledger-group">
                <header className="ledger-day">
                  <span className="day-label">{group.label}</span>
                  <span className="day-total">
                    −{formatCurrency(group.total)}
                  </span>
                </header>

                <ul className="ledger-list">
                  {group.items.map((item:ANY) => {
                    const meta = getMeta(item.subCategory);

                    return (
                      <li key={item.id} className="ledger-row">
                        <div className={`row-icon ${meta.tint}`}>
                          {meta.emoji}
                        </div>

                        <div className="row-main">
                          <p className="row-title">
                            {item.source === 'BILL'?item?.billId?.title?.replace(/\b\w/g, (c:any) =>
                              c.toUpperCase(),
                            ) : item?.subCategory?.replace(/\b\w/g, (c:any) =>
                              c.toUpperCase(),
                            )}
                          </p>

                          {item.notes && (
                            <p className="row-note">{item.notes}</p>
                          )}
                        </div>

                        <div className="row-right">
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <span className="row-amount expense">
                              −{formatCurrency(item.amount)}
                            </span>

                            <button
                              type="button"
                              aria-label={`${t("expenses.deleteExpense")} ${item.subCategory}`}
                              onClick={() => handleDeleteExpense(item)}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                width: 30,
                                height: 30,
                                borderRadius: 8,
                                border: "1px solid rgba(239, 68, 68, 0.2)",
                                background: "rgba(239, 68, 68, 0.06)",
                                color: "#dc2626",
                                cursor: "pointer",
                                padding: 0,
                              }}
                              title={t("expenses.deleteExpense")}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>

                          <span className="row-created-by">
                            {t("expenses.by")} {item.createdByName || t("expenses.you")}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </>
      ) : (
        <div className="loan-view">
          {/* Loan Summary Cards */}
          {loanSummary && (
            <div className="summary-grid">
              <SummaryCardsGrid
                summaryData={[
                  {
                    icon: <Wallet size={22} />,
                    label: t("expenses.totalLent"),
                    value: formatLoanAmount(loanSummary.totalLent),
                    variant: "income",
                    badge: t("dashboard.overall"),
                  },
                  {
                    icon: <Receipt size={22} />,
                    label: t("expenses.totalBorrowed"),
                    value: formatLoanAmount(loanSummary.totalBorrowed),
                    variant: "expense",
                    badge: t("dashboard.overall"),
                  },
                  {
                    icon: <TrendingUp size={22} />,
                    label: t("expenses.pendingToReceive"),
                    value: formatLoanAmount(loanSummary.totalPendingToReceive),
                    variant: "savings",
                    badge: t("expenses.pending"),
                  },
                  {
                    icon: <ReceiptText size={22} />,
                    label: t("expenses.pendingToPay"),
                    value: formatLoanAmount(loanSummary.totalPendingToPay),
                    variant: "balance",
                    badge: t("expenses.pending"),
                  },
                ]}
              />
            </div>
          )}

          {/* Loan Type Filters */}
          <div className="flex gap-2 my-4">
            <button
              onClick={() => setLoanTypeFilter("all")}
              className={`px-4 py-2 rounded-full text-sm ${loanTypeFilter === "all" ? "bg-emerald-50 border border-emerald-200 text-emerald-700" : "bg-white border border-border text-muted-foreground"}`}
            >
              {t("expenses.all")}
            </button>
            <button
              onClick={() => setLoanTypeFilter("lent")}
              className={`px-4 py-2 rounded-full text-sm ${loanTypeFilter === "lent" ? "bg-emerald-50 border border-emerald-200 text-emerald-700" : "bg-white border border-border text-muted-foreground"}`}
            >
              {t("expenses.lent")}
            </button>
            <button
              onClick={() => setLoanTypeFilter("borrowed")}
              className={`px-4 py-2 rounded-full text-sm ${loanTypeFilter === "borrowed" ? "bg-emerald-50 border border-emerald-200 text-emerald-700" : "bg-white border border-border text-muted-foreground"}`}
            >
              {t("expenses.borrowed")}
            </button>
          </div>

          {/* Loan Table */}
          {loanLoading ? (
            <div style={{ textAlign: "center", padding: "40px" }}>
              <p style={{ color: "var(--ink)" }}>{t("expenses.loadingLoans")}</p>
            </div>
          ) : visibleLoans.length === 0 ? (
            <div className="ledger-empty">
              <span>💰</span>
              <p>{t("expenses.noLoansYet")}</p>
            </div>
          ) : (
            <div
              style={{
                overflowX: "auto",
                backgroundColor: "white",
                borderRadius: "12px",
                border: "1px solid var(--border)",
                boxShadow: "0 1px 3px rgba(0, 0, 0, 0.08)",
              }}
            >
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  marginTop: "0",
                }}
              >
                <thead>
                  <tr
                    style={{
                      borderBottom: "2px solid var(--border)",
                      backgroundColor: "var(--secondary-50)",
                    }}
                  >
                    <th
                      style={{
                        textAlign: "left",
                        padding: "16px",
                        color: "var(--ink)",
                        fontWeight: "600",
                        fontSize: "14px",
                      }}
                    >
                      {t("expenses.person")}
                    </th>
                    <th
                      style={{
                        textAlign: "left",
                        padding: "16px",
                        color: "var(--ink)",
                        fontWeight: "600",
                        fontSize: "14px",
                      }}
                    >
                      {t("expenses.type")}
                    </th>
                    <th
                      style={{
                        textAlign: "right",
                        padding: "16px",
                        color: "var(--ink)",
                        fontWeight: "600",
                        fontSize: "14px",
                      }}
                    >
                      {t("expenses.amount")}
                    </th>
                    <th
                      style={{
                        textAlign: "right",
                        padding: "16px",
                        color: "var(--ink)",
                        fontWeight: "600",
                        fontSize: "14px",
                      }}
                    >
                      {t("expenses.settled")}
                    </th>
                    <th
                      style={{
                        textAlign: "right",
                        padding: "16px",
                        color: "var(--ink)",
                        fontWeight: "600",
                        fontSize: "14px",
                      }}
                    >
                      {t("expenses.remaining")}
                    </th>
                    <th
                      style={{
                        textAlign: "center",
                        padding: "16px",
                        color: "var(--ink)",
                        fontWeight: "600",
                        fontSize: "14px",
                      }}
                    >
                      {t("expenses.paymentStatus")}
                    </th>
                    <th
                      style={{
                        textAlign: "center",
                        padding: "16px",
                        color: "var(--ink)",
                        fontWeight: "600",
                        fontSize: "14px",
                      }}
                    >
                      {t("expenses.loanStatus")}
                    </th>
                    <th
                      style={{
                        textAlign: "center",
                        padding: "16px",
                        color: "var(--ink)",
                        fontWeight: "600",
                        fontSize: "14px",
                      }}
                    >
                      {t("expenses.dueDate")}
                    </th>
                    <th
                      style={{
                        textAlign: "center",
                        padding: "16px",
                        color: "var(--ink)",
                        fontWeight: "600",
                        fontSize: "14px",
                      }}
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visibleLoans.map((loan, index) => (
                    <tr
                      key={loan._id}
                      style={{
                        borderBottom: "1px solid var(--border)",
                        backgroundColor:
                          index % 2 === 0 ? "white" : "var(--secondary-50)",
                        transition: "background-color 0.2s",
                      }}
                      onMouseEnter={(e) => {
                        (
                          e.currentTarget as HTMLTableRowElement
                        ).style.backgroundColor = "var(--secondary-40)";
                      }}
                      onMouseLeave={(e) => {
                        (
                          e.currentTarget as HTMLTableRowElement
                        ).style.backgroundColor =
                          index % 2 === 0 ? "white" : "var(--secondary-50)";
                      }}
                    >
                      <td style={{ padding: "16px", color: "var(--ink)" }}>
                        {loan.personName}
                      </td>
                      <td style={{ padding: "16px" }}>
                        <span
                          style={{
                            padding: "6px 12px",
                            borderRadius: "6px",
                            fontSize: "12px",
                            fontWeight: "600",
                            backgroundColor:
                              loan.type === "lent" ? "#ecfdf5" : "#f0f9ff",
                            color: loan.type === "lent" ? "#047857" : "#0369a1",
                            display: "inline-block",
                          }}
                        >
                          {loan.type.charAt(0).toUpperCase() +
                            loan.type.slice(1)}
                        </span>
                      </td>
                      <td
                        style={{
                          textAlign: "right",
                          padding: "16px",
                          color: "var(--ink)",
                          fontWeight: "600",
                        }}
                      >
                        {formatLoanAmount(loan.amount)}
                      </td>
                      <td
                        style={{
                          textAlign: "right",
                          padding: "16px",
                          color: "var(--ink)",
                        }}
                      >
                        {formatLoanAmount(loan.amountSettled)}
                      </td>
                      <td
                        style={{
                          textAlign: "right",
                          padding: "16px",
                          color: "var(--ink)",
                          fontWeight: "700",
                          fontSize: "15px",
                        }}
                      >
                        {formatLoanAmount(loan.amount - loan.amountSettled)}
                      </td>
                      <td style={{ textAlign: "center", padding: "16px" }}>
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${getLoanStatusClass(loan.status)}`}
                        >
                          {loan.status.charAt(0).toUpperCase() +
                            loan.status.slice(1)}
                        </span>
                      </td>
                      <td style={{ textAlign: "center", padding: "16px" }}>
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${getLoanStatusClass(loan.status)}`}
                        >
                          {loan.loanStatus.charAt(0).toUpperCase() +
                            loan.loanStatus.slice(1)}
                        </span>
                      </td>
                      <td
                        style={{
                          textAlign: "center",
                          padding: "16px",
                          color: "var(--ink)",
                        }}
                      >
                        {loan.dueDate
                          ? new Date(loan.dueDate).toLocaleDateString("en-IN")
                          : "—"}
                      </td>
                      <td style={{ textAlign: "center", padding: "16px" }}>
                        <div className="flex gap-2 justify-center">
                          {loan.loanStatus === "open" && (
                            <>
                              <button
                                onClick={() => handleOpenRepaymentModal(loan)}
                                style={{
                                  padding: "8px 12px",
                                  fontSize: "12px",
                                  fontWeight: "600",
                                  backgroundColor: "#059669",
                                  color: "white",
                                  border: "none",
                                  borderRadius: "20px",
                                  cursor: "pointer",
                                  transition: "opacity 0.2s",
                                }}
                                onMouseEnter={(e) => {
                                  (
                                    e.currentTarget as HTMLButtonElement
                                  ).style.opacity = "0.9";
                                }}
                                onMouseLeave={(e) => {
                                  (
                                    e.currentTarget as HTMLButtonElement
                                  ).style.opacity = "1";
                                }}
                              >
                                Repay
                              </button>
                              <button
                                onClick={() => handleCloseLoan(loan)}
                                style={{
                                  padding: "8px 12px",
                                  fontSize: "12px",
                                  fontWeight: "600",
                                  backgroundColor: "#44efde",
                                  color: "white",
                                  border: "none",
                                  borderRadius: "20px",
                                  cursor: "pointer",
                                  transition: "opacity 0.2s",
                                }}
                                onMouseEnter={(e) => {
                                  (
                                    e.currentTarget as HTMLButtonElement
                                  ).style.opacity = "0.9";
                                }}
                                onMouseLeave={(e) => {
                                  (
                                    e.currentTarget as HTMLButtonElement
                                  ).style.opacity = "1";
                                }}
                              >
                                Close
                              </button>
                              <button
                                onClick={() => alert("Edit coming soon")}
                                style={{
                                  padding: "8px 12px",
                                  fontSize: "12px",
                                  fontWeight: "600",
                                  backgroundColor: "#f59e0b",
                                  color: "white",
                                  border: "none",
                                  borderRadius: "20px",
                                  cursor: "pointer",
                                  transition: "opacity 0.2s",
                                }}
                                onMouseEnter={(e) => {
                                  (
                                    e.currentTarget as HTMLButtonElement
                                  ).style.opacity = "0.9";
                                }}
                                onMouseLeave={(e) => {
                                  (
                                    e.currentTarget as HTMLButtonElement
                                  ).style.opacity = "1";
                                }}
                              >
                                Edit
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleViewRepayments(loan)}
                            title={t("expenses.viewHistory")}
                            style={{
                              padding: "8px 10px",
                              fontSize: "12px",
                              fontWeight: "600",
                              backgroundColor: "#64748b",
                              color: "white",
                              border: "none",
                              borderRadius: "20px",
                              cursor: "pointer",
                              transition: "opacity 0.2s",
                              display: "flex",
                              alignItems: "center",
                              gap: "6px",
                            }}
                          >
                            <Eye size={14} />
                            History
                          </button>

                          <button
                            onClick={() => handleDeleteLoan(loan)}
                            style={{
                              padding: "8px 12px",
                              fontSize: "12px",
                              fontWeight: "600",
                              backgroundColor: "#ef4444",
                              color: "white",
                              border: "none",
                              borderRadius: "20px",
                              cursor: "pointer",
                              transition: "opacity 0.2s",
                            }}
                            onMouseEnter={(e) => {
                              (
                                e.currentTarget as HTMLButtonElement
                              ).style.opacity = "0.9";
                            }}
                            onMouseLeave={(e) => {
                              (
                                e.currentTarget as HTMLButtonElement
                              ).style.opacity = "1";
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Loan Pagination */}
          {loanPagination && loanPagination.totalPages > 1 && (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: "8px",
                marginTop: "24px",
                marginBottom: "24px",
              }}
            >
              <button
                onClick={() => setLoanPage((p) => Math.max(1, p - 1))}
                disabled={loanPage === 1}
                style={{
                  padding: "8px 12px",
                  border: "1px solid var(--border)",
                  borderRadius: "4px",
                  cursor: loanPage === 1 ? "not-allowed" : "pointer",
                  opacity: loanPage === 1 ? 0.5 : 1,
                  color: "var(--ink)",
                }}
              >
                Previous
              </button>
              {Array.from(
                { length: loanPagination.totalPages },
                (_, i) => i + 1,
              ).map((page) => (
                <button
                  key={page}
                  onClick={() => setLoanPage(page)}
                  style={{
                    padding: "8px 12px",
                    border:
                      loanPage === page
                        ? "2px solid #059669"
                        : "1px solid var(--border)",
                    borderRadius: "4px",
                    backgroundColor:
                      loanPage === page ? "#ecfdf5" : "transparent",
                    color: loanPage === page ? "#059669" : "var(--ink)",
                    fontWeight: loanPage === page ? "600" : "400",
                    cursor: "pointer",
                  }}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() =>
                  setLoanPage((p) => Math.min(loanPagination.totalPages, p + 1))
                }
                disabled={loanPage === loanPagination.totalPages}
                style={{
                  padding: "8px 12px",
                  border: "1px solid var(--border)",
                  borderRadius: "4px",
                  cursor:
                    loanPage === loanPagination.totalPages
                      ? "not-allowed"
                      : "pointer",
                  opacity: loanPage === loanPagination.totalPages ? 0.5 : 1,
                  color: "var(--ink)",
                }}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {isModalOpen && (
        <Modal
          title="Add expense"
          onClose={() => setIsModalOpen(false)}
          modalStyle={{ width: "500px", maxHeight: "85vh" }}
          contentStyle={{ maxHeight: "calc(85vh - 110px)", overflowY: "auto" }}
        >
          <ExpenseForm
            onCreate={(e) => {
              handleCreate(e);
            }}
            onClose={() => setIsModalOpen(false)}
            loading={isSubmitLoading}
          />
        </Modal>
      )}

      {voiceModalOpen && (
        <Modal title="Voice expense entry" onClose={handleVoiceClose}>
          <div className="voice-modal">
            <p className="voice-hint" style={{ color: "var(--ink)" }}>
              {isListening
                ? "Listening… say items like “groceries 200, rent 50, food 300” and say stop when done."
                : voiceError
                  ? voiceError
                  : voiceTranscript
                    ? `Transcript: ${voiceTranscript}`
                    : "Click listen and speak multiple expense items separated by commas."}
            </p>
            <div className="voice-actions">
              <button
                type="button"
                className="button secondary"
                style={{ color: "var(--ink)" }}
                onClick={handleVoiceStart}
              >
                {isListening ? "Restart listening" : "Listen"}
              </button>
              {isListening && (
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => recognitionRef.current?.stop()}
                  style={{ color: "var(--ink)" }}
                >
                  Stop
                </button>
              )}
              <button
                type="button"
                style={{ color: "var(--ink)" }}
                className="button secondary"
                onClick={handleVoiceClose}
              >
                Close
              </button>
            </div>
            {voiceItems.length > 0 && (
              <div className="voice-items">
                {voiceItems.map((item) => (
                  <div key={item.id} className="voice-item-row">
                    <div className="voice-field">
                      <label style={{ color: "var(--ink)" }}>Item</label>
                      <input
                        style={{ color: "var(--ink)" }}
                        type="text"
                        value={item?.subCategory?.replace(/\b\w/g, (c) =>
                          c.toUpperCase(),
                        )}
                        onChange={(e) =>
                          handleVoiceItemChange(
                            item.id,
                            "subCategory",
                            e.target.value,
                          )
                        }
                      />
                    </div>
                    <div className="voice-field">
                      <label style={{ color: "var(--ink)" }}>Amount</label>
                      <input
                        style={{ color: "var(--ink)" }}
                        type="number"
                        value={item?.amount?.replace(/\b\w/g, (c) =>
                          c.toUpperCase(),
                        )}
                        onChange={(e) =>
                          handleVoiceItemChange(
                            item.id,
                            "amount",
                            e.target.value,
                          )
                        }
                      />
                    </div>
                  </div>
                ))}
                <div className="form-actions voice-submit-actions">
                  <Button
                    text="Submit recognized expenses"
                    onClick={() => handleVoiceSubmit()}
                    loading={isSubmitLoading}
                  />
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}

      {isLoanModalOpen && (
        <Modal
          title="Add Loan"
          onClose={() => setIsLoanModalOpen(false)}
          modalStyle={{ width: "500px", maxHeight: "85vh" }}
          contentStyle={{ maxHeight: "calc(85vh - 110px)", overflowY: "auto" }}
        >
          <LoanForm
            onSubmit={(data) => {
              handleCreateLoan(data);
            }}
            onClose={() => setIsLoanModalOpen(false)}
            loading={loanSubmitLoading}
          />
        </Modal>
      )}

      {isRepaymentModalOpen && selectedLoanForRepayment && (
        <Modal
          title={`Add Repayment for ${selectedLoanForRepayment.personName}`}
          onClose={() => setIsRepaymentModalOpen(false)}
          modalStyle={{ width: "500px", maxHeight: "85vh" }}
          contentStyle={{ maxHeight: "calc(85vh - 110px)", overflowY: "auto" }}
        >
          <RepaymentForm
            loan={selectedLoanForRepayment}
            onSubmit={(data) => {
              handleCreateRepayment(data);
            }}
            onClose={() => setIsRepaymentModalOpen(false)}
            loading={repaymentLoading}
          />
        </Modal>
      )}

      <RepaymentHistoryDrawer
        open={isRepaymentHistoryOpen}
        loan={selectedLoanForRepayment}
        loading={repaymentsLoading}
        repayments={repayments}
        onClose={() => {
          setIsRepaymentHistoryOpen(false)
          setRepayments(null)
          setSelectedLoanForRepayment(null)
        }}
      />

    </section>
  );
}
