import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  ArrowRight,
  Wallet,
  BadgeIndianRupee,
  TrendingUp,
  CalendarPlus,
  Gem,
  Landmark,
  ChartCandlestick,
  PiggyBank,
  Shield,
  Coins,
  Bitcoin,
  Building2,
  HandCoins,
  CalendarDays,
  RefreshCw,
  ScrollText,
  ShieldCheck,
  Baby,
  WalletCards,
  ChartNoAxesCombined,
  CandlestickChart,
  BadgePercent,
  House,
  CircleDollarSign,
} from "lucide-react";
import { useIncome } from "../../hooks/useIncome";
import { formatDate } from "../../utils/helpers";
import ConfirmModal from "../../components/common/ConfirmModal";
import Modal from "../../components/common/Modal";
import InvestmentSummaryCards from "../../components/investments/InvestmentSummaryCards";
import InvestmentAllocationChart from "../../components/investments/InvestmentAllocationChart";
import InvestmentTrendChart from "../../components/investments/InvestmentTrendChart";
import InvestmentForm, {
  normalizeInvestmentCategory,
} from "../../components/investments/InvestmentForm";
import InvestmentDetailsDrawer from "../../components/investments/InvestmentDetailsDrawer";
import InvestmentTable from "../../components/investments/InvestmentTable";
import ReminderCards from "../../components/investments/ReminderCards";
import { investmentService } from "../../services/investmentService";
import {
  useInvestmentAllocation,
  useInvestmentDashboard,
  useInvestmentHistory,
  useInvestmentTrend,
  useInvestments,
  useUpcomingInvestmentReminders,
} from "../../hooks/useInvestments";
import type { Investment } from "../../types/investment";
import "./investments.css";
import SummaryCardsGrid from "../../components/common/SummaryCardsGrid";
import DonutChart from "../../components/common/DonutChart";
import IncomeVsExpensesChart from "../../components/common/IncomeVsExpensesChart";
import DeleteConfirmModal from "../../components/common/DeleteConfirmModal";
import EmptyStateCard from "../../components/common/EmptyStateCard";
// import DatePicker from "react-datepicker";
// import { useMonth } from "../../context/MonthContext";
import DashboardSkeleton from "../Dashboard/DashboardSkeleton";

export const getInvestmentIcon = (category?: string): any => {
  const key = category?.toLowerCase().trim();

  switch (key) {
    // ─────────────────────────────
    // GOLD
    // ─────────────────────────────
    case "gold":
      return {
        icon: Gem,
        color: "#F59E0B",
        bg: "#FEF3C7",
      };

    // ─────────────────────────────
    // FIXED DEPOSIT
    // ─────────────────────────────
    case "fixed deposit":
    case "fd":
      return {
        icon: Landmark,
        color: "#8B5CF6",
        bg: "#EDE9FE",
      };

    // ─────────────────────────────
    // RECURRING DEPOSIT
    // ─────────────────────────────
    case "recurring deposit":
    case "rd":
      return {
        icon: RefreshCw,
        color: "#0EA5E9",
        bg: "#E0F2FE",
      };

    // ─────────────────────────────
    // POST OFFICE
    // ─────────────────────────────
    case "post office":
    case "postoffice":
    case "post_office":
      return {
        icon: Building2,
        color: "#0891B2",
        bg: "#CFFAFE",
      };

    // ─────────────────────────────
    // NSC
    // ─────────────────────────────
    case "nsc":
    case "national savings certificate":
      return {
        icon: ScrollText,
        color: "#2563EB",
        bg: "#DBEAFE",
      };

    // ─────────────────────────────
    // KVP
    // ─────────────────────────────
    case "kvp":
    case "kisan vikas patra":
      return {
        icon: BadgeIndianRupee,
        color: "#16A34A",
        bg: "#DCFCE7",
      };

    // ─────────────────────────────
    // PPF
    // ─────────────────────────────
    case "ppf":
    case "public provident fund":
      return {
        icon: PiggyBank,
        color: "#7C3AED",
        bg: "#EDE9FE",
      };

    // ─────────────────────────────
    // SAVINGS ACCOUNT
    // ─────────────────────────────
    case "savings account":
    case "savings":
      return {
        icon: WalletCards,
        color: "#059669",
        bg: "#D1FAE5",
      };

    // ─────────────────────────────
    // T-BILL
    // ─────────────────────────────
    case "t-bill":
    case "tbill":
    case "t bill":
      return {
        icon: BadgePercent,
        color: "#10B981",
        bg: "#ECFDF5",
      };

    // ─────────────────────────────
    // SCSS
    // ─────────────────────────────
    case "scss":
    case "senior citizens savings scheme":
      return {
        icon: ShieldCheck,
        color: "#DB2777",
        bg: "#FCE7F3",
      };

    // ─────────────────────────────
    // SSA
    // ─────────────────────────────
    case "ssa":
    case "sukanya samriddhi":
    case "sukanya samriddhi account":
      return {
        icon: Baby,
        color: "#E11D48",
        bg: "#FFE4E6",
      };

    // ─────────────────────────────
    // POST OFFICE TD
    // ─────────────────────────────
    case "post office td":
    case "post_office_td":
    case "td":
    case "time deposit":
      return {
        icon: Landmark,
        color: "#0284C7",
        bg: "#E0F2FE",
      };

    // ─────────────────────────────
    // POST OFFICE MIS
    // ─────────────────────────────
    case "post office mis":
    case "post_office_mis":
    case "mis":
    case "monthly income scheme":
      return {
        icon: WalletCards,
        color: "#059669",
        bg: "#D1FAE5",
      };

    // ─────────────────────────────
    // MUTUAL FUNDS
    // ─────────────────────────────
    case "mutual funds":
    case "mutual fund":
      return {
        icon: ChartNoAxesCombined,
        color: "#22C55E",
        bg: "#DCFCE7",
      };

    // ─────────────────────────────
    // STOCKS
    // ─────────────────────────────
    case "stocks":
    case "stock":
    case "shares":
      return {
        icon: CandlestickChart,
        color: "#2563EB",
        bg: "#DBEAFE",
      };

    // ─────────────────────────────
    // BONDS
    // ─────────────────────────────
    case "bonds":
    case "bond":
      return {
        icon: BadgePercent,
        color: "#6366F1",
        bg: "#E0E7FF",
      };

    // ─────────────────────────────
    // REAL ESTATE
    // ─────────────────────────────
    case "real estate":
    case "realestate":
      return {
        icon: House,
        color: "#14B8A6",
        bg: "#CCFBF1",
      };

    // ─────────────────────────────
    // SILVER
    // ─────────────────────────────
    case "silver":
      return {
        icon: Coins,
        color: "#64748B",
        bg: "#F1F5F9",
      };

    // ─────────────────────────────
    // INSURANCE
    // ─────────────────────────────
    case "insurance":
      return {
        icon: Shield,
        color: "#0F766E",
        bg: "#CCFBF1",
      };

    // ─────────────────────────────
    // CRYPTO
    // ─────────────────────────────
    case "crypto":
    case "cryptocurrency":
      return {
        icon: Bitcoin,
        color: "#F97316",
        bg: "#FFEDD5",
      };

    // ─────────────────────────────
    // OTHER
    // ─────────────────────────────
    case "other":
    default:
      return {
        icon: CircleDollarSign,
        color: "#6B7280",
        bg: "#F3F4F6",
      };
  }
};
export default function InvestmentsDashboardPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editInvestment, setEditInvestment] = useState<Investment | null>(null);
  const [selectedInvestmentId, setSelectedInvestmentId] = useState<
    string | null
  >(null);
  const [deleteInvestment, setDeleteInvestment] = useState<Investment | null>(
    null,
  );
  const [selectedInvestment, setSelectedInvestment] =
    useState<Investment | null>(null);
  // const { month: selectedMonth, setMonth: setSelectedMonth } = useMonth();
  const { backendIncome, loading: incomeLoading }: any = useIncome();
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const dashboardQuery = useInvestmentDashboard();
  const allocationQuery: any = useInvestmentAllocation();

  const trendQuery: any = useInvestmentTrend();
  const remindersQuery: any = useUpcomingInvestmentReminders();
  const recentQuery: any = useInvestments({ limit: 5 });
  const allInvestmentsQuery: any = useInvestments();
  const selectedInvestmentQuery: any = useInvestmentHistory(
    selectedInvestmentId ?? undefined,
  );
  const selectedInvestmentHistory =
    selectedInvestmentQuery?.data?.investments ?? null;
  const selectedInvestmentDetail = Array.isArray((selectedInvestmentQuery?.data as any)?.investments)
    ? (selectedInvestmentQuery.data as any).investments[0]
    : null;
  const selectedInvestmentWithDetails = selectedInvestmentQuery?.data
    ? {
        ...selectedInvestment,
        ...(selectedInvestmentQuery.data as any),
        ...(selectedInvestmentDetail ?? {}),
        recurringPeriodMonths:
          selectedInvestmentDetail?.recurringPeriodMonths ??
          (selectedInvestmentQuery.data as any)?.recurringPeriodMonths ??
          selectedInvestment?.recurringPeriodMonths,
        recurringEntryCount:
          selectedInvestmentDetail?.recurringEntryCount ??
          (selectedInvestmentQuery.data as any)?.recurringEntryCount ??
          selectedInvestment?.recurringEntryCount,
        recurringMonthsPaid:
          selectedInvestmentDetail?.recurringMonthsPaid ??
          (selectedInvestmentQuery.data as any)?.recurringMonthsPaid ??
          selectedInvestment?.recurringMonthsPaid,
        paidMonths:
          selectedInvestmentDetail?.paidMonths ??
          (selectedInvestmentQuery.data as any)?.paidMonths ??
          selectedInvestment?.paidMonths,
        remainingMonths:
          selectedInvestmentDetail?.remainingMonths ??
          (selectedInvestmentQuery.data as any)?.remainingMonths ??
          selectedInvestment?.remainingMonths,
        recurringEndDate:
          selectedInvestmentDetail?.recurringEndDate ??
          (selectedInvestmentQuery.data as any)?.recurringEndDate ??
          selectedInvestment?.recurringEndDate,
        nextRemainderDate:
          selectedInvestmentDetail?.nextRemainderDate ??
          selectedInvestmentDetail?.recurringNextEntryDate ??
          (selectedInvestmentQuery.data as any)?.nextRemainderDate ??
          (selectedInvestmentQuery.data as any)?.nextReminderDate ??
          selectedInvestment?.nextRemainderDate ??
          selectedInvestment?.nextReminderDate ??
          null,
      }
    : selectedInvestment;

  const handleOpenInvestmentForm = () => {
    if (incomeLoading) return;

    // if (backendIncome?.incomes?.length === 0) {
    //   setActionError(t("investments.addIncomeRequired"));
    //   return;
    // }

    setActionError(null);
    setFormOpen(true);
  };

  const recentInvestments = Array.isArray(recentQuery.data)
    ? recentQuery.data
    : (recentQuery.data?.investments ?? []);

  const createInvestmentMutation = useMutation({
    mutationFn: (data: Partial<Investment>) =>
      investmentService.createInvestment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investments"] });
      queryClient.invalidateQueries({ queryKey: ["investments-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["investments-allocation"] });
      queryClient.invalidateQueries({ queryKey: ["investments-trend"] });
      queryClient.invalidateQueries({ queryKey: ["investments-reminders"] });
      setFormOpen(false);
    },
  });

  const updateInvestmentMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Investment> }) =>
      investmentService.updateInvestment(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investments"] });
      queryClient.invalidateQueries({ queryKey: ["investments-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["investments-allocation"] });
      queryClient.invalidateQueries({ queryKey: ["investments-trend"] });
      queryClient.invalidateQueries({ queryKey: ["investments-reminders"] });
      setEditInvestment(null);
      setFormOpen(false);
    },
  });

  const deleteInvestmentMutation = useMutation({
    mutationFn: (id: string) => investmentService.deleteInvestment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investments"] });
      queryClient.invalidateQueries({ queryKey: ["investments-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["investments-allocation"] });
      queryClient.invalidateQueries({ queryKey: ["investments-trend"] });
      queryClient.invalidateQueries({ queryKey: ["investments-reminders"] });
      setDeleteInvestment(null);
    },
  });

  const duplicateInvestmentMutation = useMutation({
    mutationFn: (id: string) => investmentService.duplicateInvestment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investments"] });
      queryClient.invalidateQueries({ queryKey: ["investments-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["investments-allocation"] });
      queryClient.invalidateQueries({ queryKey: ["investments-trend"] });
    },
  });

  const [contributionOpen, setContributionOpen] = useState(false);
  const [contributionInvestment, setContributionInvestment] =
    useState<Investment | null>(null);
  const [contributionAmount, setContributionAmount] = useState<string>("");
  const [contributionCurrentValue, setContributionCurrentValue] =
    useState<string>("");
  const [contributionPurity, setContributionPurity] = useState<string>("24K");
  const [contributionNotes, setContributionNotes] = useState<string>("");

  // Update balance modal state
  const [updateBalanceOpen, setUpdateBalanceOpen] = useState(false);
  const [updateBalanceInvestment, setUpdateBalanceInvestment] =
    useState<Investment | null>(null);
  const [updateBalanceAmount, setUpdateBalanceAmount] = useState<string>("");

  const openContributionModal = (investment: Investment) => {
    const isGold = String(investment?.category ?? "").toLowerCase() === "gold";
    setContributionInvestment(investment);
    setContributionAmount("");
    setContributionCurrentValue(String(investment?.currentValue ?? ""));
    setContributionPurity((investment as any)?.purity ?? (isGold ? "24K" : ""));
    setContributionNotes("");
    setContributionOpen(true);
  };

  const openUpdateBalanceModal = (investment: Investment) => {
    setUpdateBalanceInvestment(investment);
    setUpdateBalanceAmount(String(investment?.currentValue ?? investment?.amountInvested ?? ""));
    setUpdateBalanceOpen(true);
  };

  const contributionMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      investmentService.createContribution(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investments"] });
      queryClient.invalidateQueries({ queryKey: ["investments-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["investments-allocation"] });
      queryClient.invalidateQueries({ queryKey: ["investments-trend"] });
      queryClient.invalidateQueries({ queryKey: ["investments-reminders"] });
      setContributionOpen(false);
      setContributionInvestment(null);
    },
  });

  const updateBalanceMutation = useMutation({
    mutationFn: ({ id, amount }: { id: string; amount: number }) =>
      investmentService.updateInvestment(id, {
        savingsAccount: { currentBalance: amount },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investments"] });
      queryClient.invalidateQueries({ queryKey: ["investments-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["investments-allocation"] });
      queryClient.invalidateQueries({ queryKey: ["investments-trend"] });
      queryClient.invalidateQueries({ queryKey: ["investments-reminders"] });
      setUpdateBalanceOpen(false);
      setUpdateBalanceInvestment(null);
    },
    onError: () => {
      // keep modal open for retry; errors are handled elsewhere via toast
    },
  });

  const handleContributionSubmit = () => {
    if (!contributionInvestment) return;

    const isGold =
      String(contributionInvestment?.category ?? "").toLowerCase() === "gold";
    const payload: any = {
      amountInvested: Number(contributionAmount || 0),
    };

    if (!isGold) {
      payload.currentValue = Number(
        contributionCurrentValue || contributionInvestment?.currentValue || 0,
      );
    }

    if (isGold && contributionPurity) payload.purity = contributionPurity;
    if (contributionNotes) payload.notes = contributionNotes;

    contributionMutation.mutate({
      id: contributionInvestment._id,
      data: payload,
    });
  };

  const activateCategoryMutation = useMutation({
    mutationFn: (category: string) =>
      investmentService.activateCategory(category),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investments"] });
      queryClient.invalidateQueries({ queryKey: ["investments-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["investments-allocation"] });
      queryClient.invalidateQueries({ queryKey: ["investments-trend"] });
      queryClient.invalidateQueries({ queryKey: ["investments-reminders"] });
    },
  });

  const deactivateCategoryMutation = useMutation({
    mutationFn: (category: string) =>
      investmentService.deactivateCategory(category),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["investments"] });
      queryClient.invalidateQueries({ queryKey: ["investments-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["investments-allocation"] });
      queryClient.invalidateQueries({ queryKey: ["investments-trend"] });
      queryClient.invalidateQueries({ queryKey: ["investments-reminders"] });
    },
  });

  const summary = dashboardQuery.data && {
    totalInvested: dashboardQuery.data.totalInvested,
    totalCurrentValue: dashboardQuery.data.currentPortfolioValue,
    gain: dashboardQuery.data.gain,
    gainPercentage: dashboardQuery.data.gainPercentage ?? 0,
    thisMonthGain: dashboardQuery.data.thisMonthGain,
    thisMonthGainPercentage: dashboardQuery.data.thisMonthGainPercentage,
    thisMonthInvestment: dashboardQuery.data.monthlyInvested,
    monthlyComparisonPercentage:
      dashboardQuery.data.monthlyComparisonPercentage,
  };

  const topReminders = remindersQuery?.data?.reminders ?? [];

  // Normalize allocation data for DonutChart and compute total allocation
  const allocationRaw = allocationQuery?.data?.allocation ?? [];
  const allocationDonutData = Array.isArray(allocationRaw)
    ? allocationRaw.map((a: any) => ({
        name: a.category || a.name || "Others",
        value: a.value ?? a.amount ?? 0,
        percentage: a.percentage ?? 0,
        amount: a.value ?? a.amount ?? 0,
        category: a.category,
      }))
    : [];

  const totalAllocation = allocationDonutData.reduce(
    (sum, it) => sum + (it.amount ?? 0),
    0,
  );

  const handleSubmitInvestment = (formData: any) => {
    const normalizedCategory = normalizeInvestmentCategory(formData.category);
    console.log(
      "Submitting investment with normalized category:",
      normalizedCategory,
      "and formData:",
      formData,
    );
    const scheme = formData.scheme || formData.po_scheme;
    const isPostOffice =
      normalizedCategory === "Post Office" ||
      ["TD", "NSC", "KVP", "MIS", "PPF", "SCSS", "SSA"].includes(scheme);

    if (isPostOffice) {
      const postOfficeScheme = scheme;
      if (!postOfficeScheme) {
        setActionError("Please select a Post Office scheme.");
        return Promise.resolve();
      }
      console.log("formDataformData", formData);

      const payload: any = {
        investmentName: formData.investmentName,
        category: "postOffice",
        scheme: postOfficeScheme,
        amountInvested: Number(formData.amountInvested || 0),
        frequency: "OneTime",
        status: "ACTIVE",
        currency: "INR",
        interestRate: formData.interestRate
          ? Number(formData.interestRate)
          : undefined,
        notes: formData.notes || "Post Office investment",
        ...(formData.fundingPreview ? { fundingPreview: formData.fundingPreview } : {}),
        ...(formData.confirmHistoricalFunds === true ? { confirmHistoricalFunds: true } : {}),
        ...(formData.idempotencyKey ? { idempotencyKey: formData.idempotencyKey } : {}),
        tenureYears: formData.tenureYears ? Number(formData.tenureYears) : 1,
        purchaseDate:
          formData.purchaseDate ||
          formData.investmentDate ||
          new Date().toISOString(),
      };

      const selectedDate =
        formData.investmentDate ||
        formData.po_investmentDate ||
        formData.po_openingDate ||
        formData.purchaseDate;
      if (selectedDate) {
        payload.investmentDate = selectedDate;
        payload.purchaseDate = selectedDate;
      }
      if (formData.po_interestRate != null) {
        payload.interestRate = Number(formData.po_interestRate);
      }
      if (formData.po_openingDate || formData.accountOpeningDate) {
        payload.accountOpeningDate =
          formData.po_openingDate || formData.accountOpeningDate;
      }
      if (postOfficeScheme === "TD" && formData.po_tenureYears) {
        payload.tenureYears = Number(formData.po_tenureYears);
      }
      if (postOfficeScheme === "KVP") {
        const maturityMonths = Number(
          formData.po_maturityMonths || formData.maturityMonths || 0,
        );
        if (maturityMonths > 0) payload.maturityMonths = maturityMonths;
      }
      if (postOfficeScheme === "PPF" || postOfficeScheme === "SSA") {
        const openingDate =
          formData.po_openingDate ||
          formData.accountOpeningDate ||
          selectedDate;
        const contributionAmount = Number(
          formData.po_totalContributed || formData.amountInvested || 0,
        );
        if (openingDate && contributionAmount > 0) {
          payload.accountOpeningDate = openingDate;
          payload.contributions = [
            { date: openingDate, amount: contributionAmount },
          ];
        }
      }

      if (editInvestment) {
        return updateInvestmentMutation
          .mutateAsync({ id: editInvestment._id, data: payload })
          .then(() => undefined);
      }

      return createInvestmentMutation
        .mutateAsync(payload)
        .then(() => undefined);
    }

    const basePayload: any = {
      investmentName: formData.investmentName,
      category: formData.category,
      purity:
        formData.purity ?? (formData.category === "Gold" ? "24K" : undefined),
      platform: formData.platform,
      purchaseDate: formData.purchaseDate,
      frequency: formData.frequency,
      reminderEnabled: Boolean(formData.reminderEnabled),
      reminderDate: formData.reminderEnabled
        ? String(Number(formData.reminderDate)).padStart(2, "0")
        : undefined,
      isAutoMark: formData.isAutoMark ?? true,
      notes: formData.notes,
      isGrouped: false,
      ...(normalizedCategory === "gold"
        ? {
            recurringPeriodMonths: Number(formData.recurringPeriodMonths || 12),
            recurringEntryCount: Number(formData.recurringEntryCount || 12),
            recurringEndDate: formData.recurringEndDate,
            existingInvestmentId: editInvestment?._id ?? formData.existingInvestmentId ?? null,
          }
        : {
            existingInvestmentId: formData.existingInvestmentId ?? null,
          }),
      ...(formData.fundingPreview ? { fundingPreview: formData.fundingPreview } : {}),
      ...(formData.confirmHistoricalFunds === true ? { confirmHistoricalFunds: true } : {}),
      ...(formData.idempotencyKey ? { idempotencyKey: formData.idempotencyKey } : {}),
    };

    // FD payload
    if (normalizedCategory === "fd") {
      const principal = Number(
        formData.fd_principalAmount || formData.amountInvested || 0,
      );
      const fdObj: any = {
        principalAmount: principal,
        interestRate: Number(formData.fd_interestRate || 0),
        tenureValue: Number(formData.fd_tenureValue || 0),
        tenureUnit: formData.fd_tenureUnit || "months",
        compoundingFrequency: formData.fd_compoundingFrequency || "quarterly",
        bankName: formData.fd_bankName || undefined,
        accountNumber: formData.fd_accountNumber || undefined,
        nomineeName: formData.fd_nomineeName || undefined,
        maturityDate: formData.fd_maturityDate || undefined,
        startDate: formData.fd_startDate || formData.purchaseDate || undefined,
        autoRenewal: !!formData.fd_autoRenewal,
      };

      basePayload.amountInvested = principal;
      basePayload.fd = fdObj;
    } else if (normalizedCategory === "rd") {
      const monthly = Number(
        formData.rd_monthlyInstallment || formData.amountInvested || 0,
      );
      const rdObj: any = {
        monthlyInstallment: monthly,
        interestRate: Number(formData.rd_interestRate || 0),
        tenureValue: Number(formData.rd_tenureValue || 0),
        tenureUnit: formData.rd_tenureUnit || "months",
        compoundingFrequency: formData.rd_compoundingFrequency || "quarterly",
        bankName: formData.rd_bankName || undefined,
        accountNumber: formData.rd_accountNumber || undefined,
        nomineeName: formData.rd_nomineeName || undefined,
        maturityDate: formData.rd_maturityDate || undefined,
        startDate: formData.rd_startDate || formData.purchaseDate || undefined,
        autoRenewal: !!formData.rd_autoRenewal,
      };

      basePayload.amountInvested = monthly;
      basePayload.rd = rdObj;
    } else {
      basePayload.amountInvested = Number(formData.amountInvested || 0);
      basePayload.currentValue = Number(formData.currentValue || 0);
    }

    if (editInvestment) {
      return updateInvestmentMutation
        .mutateAsync({
          id: editInvestment._id,
          data: basePayload,
        })
        .then(() => undefined);
    }

    return createInvestmentMutation
      .mutateAsync(basePayload)
      .then(() => undefined);
  };

  const handleDeleteInvestment = () => {
    if (deleteInvestment) {
      deleteInvestmentMutation.mutate(deleteInvestment._id);
      setConfirmDeleteOpen(false);
      return;
    }
    setConfirmDeleteOpen(false);
  };

  const handleEdit = (investment: Investment) => {
    setEditInvestment(investment);
    setFormOpen(true);
  };

  const handleDelete = (investment: Investment) => {
    setDeleteInvestment(investment);
    setConfirmDeleteOpen(true);
  };

  const handleDuplicate = (investment: Investment) => {
    duplicateInvestmentMutation.mutate(investment._id);
  };

  const formatCurrency = (value: number) => {
    if (!value && value !== 0) return "—";
    return `₹${value.toLocaleString()}`;
  };

  const summaryData: any[] = [
    {
      icon: <Wallet size={22} />,
      label: t("investments.totalInvested"),
      value: formatCurrency(summary?.totalInvested ?? 0),
      badge: t("investments.overall"),
      variant: "balance",
      description: t("investments.invested"),
    },
    {
      icon: <CalendarPlus size={22} />,
      label: t("investments.thisMonthInvested"),
      value: formatCurrency(summary?.totalInvested ?? 0),
      badge: t("investments.monthly"),
      compareText: t("investments.vsLastMonth"),
      variant: "savings",
      percentage: summary?.monthlyComparisonPercentage ?? 0,
    },
    {
      icon: <BadgeIndianRupee size={22} />,
      label: t("investments.currentValue"),
      value: formatCurrency(summary?.totalCurrentValue ?? 0),
      badge: t("investments.monthly"),
      compareText: t("investments.vsLastMonth"),
      variant: "income",
      percentage: summary?.gainPercentage ?? 0,
    },
    {
      icon: <TrendingUp size={22} />,
      label: t("investments.gainLoss"),
      value: formatCurrency(summary?.gain ?? 0),
      badge: t("investments.monthly"),
      compareText: t("investments.vsLastMonth"),
      variant: "investment",
      percentage: summary?.gainPercentage ?? 0,
    },
  ];

  const Schemes = {
    TD: "Time Deposit",
    NSC: "National Savings Certificate",
    KVP: "Kisan Vikas Patra",
    MIS: "Monthly Income Scheme",
    PPF: "Public Provident Fund",
    SCSS: "Senior Citizens Savings Scheme",
    SSA: "Sukanya Samriddhi Account",
  };

  const isLoading =
    dashboardQuery.isLoading ||
    allocationQuery.isLoading ||
    trendQuery.isLoading ||
    remindersQuery.isLoading ||
    recentQuery.isLoading;

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="investments-page">
      <div className="page-title-row">
        <div>
          <p style={{ color: "var(--text)" }}>{t("investments.title")}</p>
          <h2 style={{ color: "var(--text)" }}>
            {t("investments.portfolioOverview")}
          </h2>
        </div>
        <div className="actions-row">
          <button
            type="button"
            className="button primary"
            onClick={handleOpenInvestmentForm}
          >
            <Plus size={16} /> {t("investments.addInvestment")}
          </button>
        </div>
      </div>

      {actionError && (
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

      {/* Summary Cards Grid */}
      <SummaryCardsGrid summaryData={summaryData} />

      <div className="investment-panels-grid" style={{ marginTop: "-30px" }}>
        <DonutChart
          noDataTitle={t("investments.noInvestmentAllocation")}
          noDataDescription={t("investments.noInvestmentsDescription")}
          data={allocationDonutData}
          totalExpenses={totalAllocation}
          title={t("investments.investmentAllocation")}
        />
        <IncomeVsExpensesChart
          variant="investment"
          data={trendQuery?.data?.trend ?? []}
          title={t("investments.monthlyInvestmentTrend")}
          selectedYear={"2026"}
          onYearChange={() => {}}
        />
      </div>

      <div className="investment-panels-grid secondary-panels-grid">
        <section className="panel my-investments-panel">
          <div className="panel-header panel-header-subtitle">
            <div>
              <h3>{t("investments.myInvestments")}</h3>
              <p>{t("investments.portfolioOverviewByCategory")}</p>
            </div>
          </div>
          <div className="my-investments-list">
            {recentInvestments.length === 0 ? (
              <EmptyStateCard
                showButton={false}
                variant="transactions"
                title={t("investments.noInvestmentsFound")}
                description={t("investments.noInvestmentsDescription")}
              />
            ) : (
              recentInvestments.map((item: any, index: number) => {
                const gainLossValue = Number(item?.gainLoss ?? 0);
                const gainLossPercentageValue = Number(
                  item?.gainLossPercentage ?? 0,
                );
                const isPositiveGain = gainLossValue >= 0;
                const isPositivePercentage = gainLossPercentageValue >= 0;
                const displayAmount = Math.abs(gainLossValue).toLocaleString();
                const displayPercentage = Math.abs(
                  gainLossPercentageValue,
                ).toFixed(2);
                const {
                  icon: Icon,
                  color,
                  bg,
                } = getInvestmentIcon(item.category);

                return (
                  <div key={String(item?._id ?? item?.id ?? `investment-card-${index}`)} className="investment-card-item">
                    <div className="investment-card-row">
                      <div className="investment-left">
                        <div
                          className="investment-icon"
                          style={{ background: bg }}
                        >
                          <Icon size={20} color={color} />
                        </div>

                        <div>
                          <div className="investment-name">
                            {item?.category?.replace(/\b\w/g, (c) =>
                              c.toUpperCase(),
                            )}
                          </div>

                          <div className="investment-transactions">
                            {item?.transactions} {t("investments.transactions")}
                          </div>

                          <div className="investment-transactions">
                            By {item?.userId?.name}
                          </div>
                          {item.category === "Gold" && (
                            <div
                              className="investment-transactions"
                              style={{ fontWeight: "bold" }}
                            >
                              Weight:{" "}
                              {Math.abs(item?.goldWeightGrams).toFixed(2)}
                            </div>
                          )}
                        </div>
                      </div>

                      {(() => {
                        const norm = normalizeInvestmentCategory(
                          item?.category,
                        );

                        if (norm === "fd") {
                          const fd = item?.fd || item;
                          const backendFdSummaryGain = Number(
                            fd?.fdSummary?.gainLossPercentage ??
                              item?.fdSummary?.gainLossPercentage ??
                              0,
                          );
                          const derivedFdGainPercentage =
                            Number(fd?.principalAmount) > 0
                              ? (Number(fd?.totalInterest ?? 0) /
                                  Number(fd?.principalAmount)) *
                                100
                              : 0;
                          const fdGainPercentage =
                            backendFdSummaryGain !== 0
                              ? backendFdSummaryGain
                              : derivedFdGainPercentage;
                          const isPositiveFdGain = fdGainPercentage >= 0;

                          return (
                            <>
                              <div className="investment-value-block">
                                <div className="investment-value">
                                  ₹
                                  {(
                                    fd?.principalAmount ??
                                    fd?.amountInvested ??
                                    0
                                  ).toLocaleString()}
                                </div>
                                <span>Principal</span>
                              </div>
                              <div className="investment-value-block">
                                <div
                                  className="investment-value"
                                  style={{ color: "green" }}
                                >
                                  ₹{item?.currentValue?.toLocaleString()}
                                </div>
                                <span style={{ color: "green" }}>
                                  {t("investments.currentValue")}
                                </span>
                              </div>
                              <div className="investment-value-block">
                                <div className="investment-value">
                                  {(fd?.interestRate ?? 0).toFixed
                                    ? `${(fd?.interestRate ?? 0).toFixed(2)}%`
                                    : `${fd?.interestRate ?? 0}%`}
                                </div>
                                <span>Interest</span>
                              </div>
                              <div className="investment-value-block">
                                <div className="investment-value">
                                  ₹
                                  {Number(
                                    fd?.totalInterest ?? 0,
                                  ).toLocaleString()}
                                </div>
                                <span>{"Total Interest Gain"}</span>
                              </div>
                              <div className="investment-value-block">
                                <div className="investment-value">
                                  {fd?.tenureValue ??
                                    fd?.tenureMonths ??
                                    item?.tenure ??
                                    "—"}
                                </div>
                                <span>Tenure</span>
                              </div>
                              <div className="investment-value-block">
                                <div className="investment-value">
                                  {fd?.maturityDate
                                    ? formatDate(fd.maturityDate)
                                    : item?.maturityDate
                                      ? formatDate(item.maturityDate)
                                      : "—"}
                                </div>
                                <span>Maturity</span>
                              </div>
                              <div
                                className={`investment-return ${isPositiveFdGain ? "positive" : "negative"}`}
                              >
                                {isPositiveFdGain ? "+" : "-"}
                                {Math.abs(fdGainPercentage).toFixed(2)}%
                              </div>
                            </>
                          );
                        }

                        if (norm === "rd") {
                          const rd = item?.rd || item;
                          return (
                            <>
                              <div className="investment-value-block">
                                <div className="investment-value">
                                  ₹
                                  {(
                                    rd?.monthlyInstallment ??
                                    rd?.amountInvested ??
                                    0
                                  ).toLocaleString()}
                                </div>
                                <span>Installment</span>
                              </div>

                              <div className="investment-value-block">
                                <div className="investment-value">
                                  {(rd?.interestRate ?? 0).toFixed
                                    ? `${(rd?.interestRate ?? 0).toFixed(2)}%`
                                    : `${rd?.interestRate ?? 0}%`}
                                </div>
                                <span>Interest</span>
                              </div>

                              <div className="investment-value-block">
                                <div className="investment-value">
                                  {rd?.paidInstallments +
                                    " / " +
                                    rd?.totalInstallments}
                                </div>
                                <span>Paid / Tenure</span>
                              </div>

                              <div className="investment-value-block">
                                <div className="investment-value">
                                  ₹
                                  {Number(
                                    rd?.rdSummary?.totalDepositedAtMaturity ??
                                      rd?.totalDeposited ??
                                      0,
                                  ).toLocaleString()}
                                </div>
                                <span>Total Deposit at Maturity</span>
                              </div>

                              <div className="investment-value-block">
                                <div
                                  className="investment-value"
                                  style={{ color: "green" }}
                                >
                                  ₹
                                  {Number(
                                    rd?.rdSummary?.maturityValue ??
                                      rd?.maturityAmount ??
                                      rd?.rdSummary?.maturityAmount ??
                                      0,
                                  ).toLocaleString()}
                                </div>
                                <span>Estimated Maturity Value</span>
                              </div>

                              <div className="investment-value-block">
                                <div className="investment-value">
                                  {rd?.maturityDate
                                    ? formatDate(rd.maturityDate)
                                    : item?.maturityDate
                                      ? formatDate(item.maturityDate)
                                      : "—"}
                                </div>
                                <span>Maturity Date</span>
                              </div>
                            </>
                          );
                        }

                        if (norm === "post office") {
                          const gain =
                            Number(
                              item?.maturityValue ?? item?.currentValue ?? 0,
                            ) - Number(item?.amountInvested ?? 0);
                          const isPositiveGain = gain >= 0;
                          const displayAmount = Math.abs(gain).toLocaleString();
                          const baseValue = Number(item?.amountInvested ?? 0);
                          const percentageGain =
                            baseValue > 0 ? (gain / baseValue) * 100 : 0;
                          const isPositivePercentage = percentageGain >= 0;
                          const displayPercentage =
                            Math.abs(percentageGain).toFixed(2);

                          return (
                            <>
                             <div className="investment-value-block">
                                <div className="investment-value">
                                  {Schemes[item?.scheme as keyof typeof Schemes]}
                                </div>
                                <span>{'Scheme Name'}</span>
                              </div>
                              <div className="investment-value-block">
                                <div className="investment-value">
                                  ₹{item?.amountInvested?.toLocaleString()}
                                </div>
                                <span>{t("investments.invested")}</span>
                              </div>

                              <div className="investment-value-block">
                                <div className="investment-value">
                                  ₹{item?.maturityValue?.toLocaleString()}
                                </div>
                                <span>{"Current Maturity Value"}</span>
                              </div>

                              <div className="investment-value-block">
                                <div className="investment-value">
                                  {item?.interestRate}
                                </div>
                                <span>{"Interest Rate"}</span>
                              </div>

                              <div className="investment-value-block">
                                <div
                                  className="investment-value"
                                  style={{
                                    color: isPositiveGain
                                      ? "#16a34a"
                                      : "#dc2626",
                                  }}
                                >
                                  ₹{displayAmount}
                                </div>
                                <span
                                  style={{
                                    color: isPositiveGain
                                      ? "#16a34a"
                                      : "#dc2626",
                                  }}
                                >
                                  {isPositiveGain
                                    ? "Amount gain"
                                    : "Amount loss"}
                                </span>
                              </div>

                              <div
                                className={`investment-return ${isPositivePercentage ? "positive" : "negative"}`}
                              >
                                {isPositivePercentage ? "+" : ""}
                                {displayPercentage}%
                              </div>
                            </>
                          );
                        }

                        // fallback for other categories
                        return (
                          <>
                            <div className="investment-value-block">
                              <div className="investment-value">
                                ₹{item?.amountInvested?.toLocaleString()}
                              </div>
                              <span>{t("investments.invested")}</span>
                            </div>

                            <div className="investment-value-block">
                              <div className="investment-value">
                                ₹{item?.currentValue?.toLocaleString()}
                              </div>
                              <span>{t("investments.currentValue")}</span>
                            </div>

                            {item.category === "Gold" && (
                              <div className="investment-value-block">
                                <div className="investment-value">
                                  {Math.abs(item?.goldWeightGrams).toFixed(2)}
                                </div>
                                <span>{"Estimated Weight"}</span>
                              </div>
                            )}

                            <div className="investment-value-block">
                              <div
                                className="investment-value"
                                style={{
                                  color: isPositiveGain ? "#16a34a" : "#dc2626",
                                }}
                              >
                                ₹{displayAmount}
                              </div>
                              <span
                                style={{
                                  color: isPositiveGain ? "#16a34a" : "#dc2626",
                                }}
                              >
                                {isPositiveGain ? "Amount gain" : "Amount loss"}
                              </span>
                            </div>

                            <div
                              className={`investment-return ${isPositivePercentage ? "positive" : "negative"}`}
                            >
                              {isPositivePercentage ? "+" : ""}
                              {displayPercentage}%
                            </div>
                          </>
                        );
                      })()}

                      <div className="investment-actions">
                        <button
                          type="button"
                          className="investment-add-button"
                          onClick={() => openContributionModal(item)}
                          data-tooltip="Add contribution"
                          aria-label="Add contribution"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    {item.category === "Gold" && (
                      <div className="investment-card-footnote">
                        <p style={{ color: "#6d86f2" }}>
                          This Gold values are updated automatically based on
                          the Market Value, not the purchase price.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* <section className="panel reminders-panel">
          <div className="panel-header panel-header-subtitle">
            <div>
              <h3>{t("investments.upcomingInvestmentReminders")}</h3>
              <p>{t("investments.stayOnTopOfContributions")}</p>
            </div>
          </div>
          <ReminderCards reminders={topReminders} />
        </section> */}
      </div>

      <section className="panel recent-table-panel">
        <div className="panel-header panel-header-with-actions">
          <h3>{t("investments.recentInvestments")}</h3>
        </div>
        <InvestmentTable
          investments={recentInvestments}
          onView={(investment) => {
            setSelectedInvestment(investment);
            setSelectedInvestmentId(investment._id ?? null);
          }}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onDuplicate={handleDuplicate}
          onDeactivate={(investment) => {
            if (investment?.category) {
              deactivateCategoryMutation.mutate(investment.category);
            }
          }}
          onActivate={(investment) => {
            if (investment?.category) {
              activateCategoryMutation.mutate(investment.category);
            }
          }}
        />
      </section>

      <section className="investment-cta-panel">
        {/* Background SVG */}
        <svg
          className="investment-cta-bg"
          viewBox="0 0 1200 220"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="bgGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F4FFF8" />
              <stop offset="100%" stopColor="#E8FFF1" />
            </linearGradient>

            <linearGradient id="waveGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#D8FAE7" />
              <stop offset="100%" stopColor="#BDF4D7" />
            </linearGradient>
          </defs>

          <rect width="1200" height="220" rx="24" fill="url(#bgGradient)" />

          <path
            d="
      M0 170
      C180 120 340 200 520 170
      C720 135 910 210 1200 145
      L1200 220
      L0 220
      Z"
            fill="url(#waveGradient)"
            opacity=".9"
          />
        </svg>

        {/* Left */}
        <div className="cta-left">
          <div className="cta-icon-circle">
            {/* Lightbulb */}
            <svg
              width="42"
              height="42"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#16A34A"
              strokeWidth="2"
            >
              <path d="M9 18h6" />
              <path d="M10 22h4" />
              <path d="M12 2a7 7 0 0 0-4 12c1 1 2 2 2 4h4c0-2 1-3 2-4A7 7 0 0 0 12 2z" />
              <path d="M12 6v2" />
            </svg>
          </div>

          <div>
            <h3>Consistent investments today, secure tomorrow.</h3>

            <p>Keep investing regularly to achieve your financial goals.</p>
          </div>
        </div>

        {/* Right Illustration */}
        <div className="cta-growth">
          <svg width="120" height="90" viewBox="0 0 120 90" fill="none">
            <defs>
              <linearGradient id="greenBars" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4ADE80" />
                <stop offset="100%" stopColor="#16A34A" />
              </linearGradient>
            </defs>

            {/* Bars */}
            <rect
              x="18"
              y="58"
              width="10"
              height="18"
              rx="2"
              fill="url(#greenBars)"
            />
            <rect
              x="36"
              y="48"
              width="10"
              height="28"
              rx="2"
              fill="url(#greenBars)"
            />
            <rect
              x="54"
              y="34"
              width="10"
              height="42"
              rx="2"
              fill="url(#greenBars)"
            />
            <rect
              x="72"
              y="22"
              width="10"
              height="54"
              rx="2"
              fill="url(#greenBars)"
            />

            {/* Arrow */}
            <path
              d="M18 55L43 44L61 31L82 14"
              stroke="#22C55E"
              strokeWidth="5"
              strokeLinecap="round"
            />

            <path
              d="M75 13H92V30"
              stroke="#22C55E"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Decorative */}
            <circle cx="105" cy="20" r="6" fill="#BBF7D0" opacity=".8" />
            <circle cx="100" cy="52" r="4" fill="#DCFCE7" />
          </svg>
        </div>
      </section>

      {contributionOpen && (
        <Modal
          title="Add Contribution"
          onClose={() => {
            setContributionOpen(false);
            setContributionInvestment(null);
            setContributionPurity("24K");
          }}
          modalStyle={{ width: "420px", maxHeight: "70vh" }}
          contentStyle={{ maxHeight: "calc(70vh - 110px)", overflowY: "auto" }}
        >
          <div className="form-grid" style={{ padding: 8 }}>
            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>
                Contribution Amount *
              </label>
              <input
                style={{ color: "var(--ink)" }}
                type="number"
                min="0"
                step="0.01"
                value={contributionAmount}
                onChange={(e) => setContributionAmount(e.target.value)}
              />
            </div>

            {String(contributionInvestment?.category ?? "").toLowerCase() ===
            "gold" ? (
              <div className="form-group">
                <label style={{ color: "var(--ink)" }}>Gold Purity</label>
                <select
                  style={{ color: "var(--ink)" }}
                  value={contributionPurity}
                  onChange={(e) => setContributionPurity(e.target.value)}
                >
                  {["24K", "22K", "21K", "20K", "18K", "16K", "14K", "10K"].map(
                    (value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ),
                  )}
                </select>
              </div>
            ) : (
              <div className="form-group">
                <label style={{ color: "var(--ink)" }}>Current Value *</label>
                <input
                  style={{ color: "var(--ink)" }}
                  type="number"
                  min="0"
                  step="0.01"
                  value={contributionCurrentValue}
                  onChange={(e) => setContributionCurrentValue(e.target.value)}
                />
              </div>
            )}

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>Notes</label>
              <input
                style={{ color: "var(--ink)" }}
                type="text"
                value={contributionNotes}
                onChange={(e) => setContributionNotes(e.target.value)}
              />
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="button secondary"
                onClick={() => {
                  setContributionOpen(false);
                  setContributionInvestment(null);
                  setContributionPurity("24K");
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                className="button primary"
                onClick={handleContributionSubmit}
              >
                Add Contribution
              </button>
            </div>
          </div>
        </Modal>
      )}

      {updateBalanceOpen && (
        <Modal
          title={t('investments.updateBalance') || 'Update Balance'}
          onClose={() => {
            setUpdateBalanceOpen(false);
            setUpdateBalanceInvestment(null);
            setUpdateBalanceAmount("");
          }}
          modalStyle={{ width: "420px", maxHeight: "70vh" }}
          contentStyle={{ maxHeight: "calc(70vh - 110px)", overflowY: "auto" }}
        >
          <div className="form-grid" style={{ padding: 8 }}>
            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>{t('investments.currentBalance') || 'New Balance'}</label>
              <input
                style={{ color: "var(--ink)" }}
                type="number"
                min="0"
                step="0.01"
                value={updateBalanceAmount}
                onChange={(e) => setUpdateBalanceAmount(e.target.value)}
              />
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="button secondary"
                onClick={() => {
                  setUpdateBalanceOpen(false);
                  setUpdateBalanceInvestment(null);
                  setUpdateBalanceAmount("");
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                className="button primary"
                onClick={() => {
                  if (!updateBalanceInvestment) return;
                  updateBalanceMutation.mutate({ id: updateBalanceInvestment._id, amount: Number(updateBalanceAmount || 0) });
                }}
                disabled={updateBalanceMutation.isLoading}
              >
                {updateBalanceMutation.isLoading ? 'Updating...' : (t('investments.updateBalance') || 'Update')}
              </button>
            </div>
          </div>
        </Modal>
      )}

      <InvestmentForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditInvestment(null);
        }}
        submitting={
          createInvestmentMutation.isLoading ||
          updateInvestmentMutation.isLoading
        }
        onSubmit={handleSubmitInvestment}
        initialValues={editInvestment ?? undefined}
        existingInvestments={
          Array.isArray(allInvestmentsQuery.data)
            ? allInvestmentsQuery.data
            : (allInvestmentsQuery.data?.investments ?? [])
        }
      />

      {confirmDeleteOpen && (
        <DeleteConfirmModal
          title="Delete investment"
          description={deleteInvestment?.investmentName}
          onClose={() => setConfirmDeleteOpen(false)}
          handleSubmit={() => handleDeleteInvestment()}
        />
      )}

      <InvestmentDetailsDrawer
        open={Boolean(selectedInvestmentId)}
        loading={selectedInvestmentQuery.isLoading}
        onClose={() => setSelectedInvestmentId(null)}
        investment={selectedInvestmentWithDetails as Investment | null}
        history={selectedInvestmentHistory}
        onOpenContribution={openContributionModal}
        onOpenUpdateBalance={openUpdateBalanceModal}
      />
    </div>
  );
}
