import { useEffect, useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useIncome } from "../../hooks/useIncome";
import { Bell, CalendarDays, Repeat, ShieldCheck, Plus } from "lucide-react";
import SummaryCardsGrid from "../../components/common/SummaryCardsGrid";
import BillSummaryChart from "../../components/common/BillSummaryChart";
import CalendarWidget from "../../components/common/CalendarWidget";
import ReminderList from "../../components/common/ReminderList";
import UpcomingBillsTable from "../../components/common/UpcomingBillsTable";
import BillFormModal from "../../components/common/BillFormModal";
import ReminderModal from "../../components/common/ReminderModal";
import MarkPaidModal from "../../components/common/MarkPaidModal";
import { billService } from "../../services/billService";
import { useBills } from "../../hooks/useBills";
import useBillReminders from "../../hooks/useBillReminders";
import useBillSummary from "../../hooks/useBillSummary";
import type { Bill, Reminder } from "../../types/bill";
import "./bills.css";
import DeleteConfirmModal from "../../components/common/DeleteConfirmModal";
import UpcomingBillsComponent from "../../components/common/UpcomingBillsComponent";
import DashboardSkeleton from "../Dashboard/DashboardSkeleton";

type BillFilter = "upcoming" | "paid" | "overdue" | "all";

export default function BillsPage() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<BillFilter>("upcoming");
  const [searchTerm, setSearchTerm] = useState("");
  const [isBillModalOpen, setBillModalOpen] = useState(false);
  const [isReminderModalOpen, setReminderModalOpen] = useState(false);
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [selectedReminder, setSelectedReminder] = useState<Reminder | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<Bill | null>(null);
  const [markPaidTarget, setMarkPaidTarget] = useState<Bill | null>(null);
  const [calendarEvents, setCalendarEvents] = useState<any[]>([]);
  const [actionError, setActionError] = useState<string | null>(null);
  const { backendIncome, loading: incomeLoading }: any = useIncome();
  const [recentPaidBills, setRecentPaidBills] = useState<Bill[]>([]);
  const [summaryData, setSummaryData] = useState<any>([]);

  const billsQuery = useBills();
  const remindersQuery: any = useBillReminders();
  const summaryQuery: any = useBillSummary();
  const queryClient = useQueryClient();
  const isLoading =
    summaryQuery.isLoading || billsQuery.isLoading || remindersQuery.isLoading;

  useEffect(() => {
    billService
      .getDashboard()
      .then((data: any) => {
        setCalendarEvents(data?.calendarEvents ?? []);
        setRecentPaidBills(data?.recentPaidBills ?? []);
        setSummaryData({
          upcomingBillsCount: data?.upcomingBillsCount || 0,
          totalDue: data?.totalDue || 0,
          paidThisMonth: data?.paidThisMonth || 0,
          overdueCount: data?.overdueCount || 0,
          autoPayCount: data?.autoPayCount || 0,
        });
      })
      .catch((error) => {
        console.error("/api/bills/dashboard error", error);
      });
  }, []);
  const bills: any[] = useMemo(() => {
    const data = billsQuery.data
    if (!Array.isArray(data)) return []
    return data.filter((bill: any) => bill != null)
  }, [billsQuery.data]);

  useEffect(() => {
    if (bills && bills.length > 0) {
      const upcomingBills = bills.filter(
        (bill: any) => bill?.status === "upcoming",
      );
      const recentPaidBills = bills.filter(
        (bill: any) => bill?.status === "paid",
      );
      const overdueBills = bills.filter(
        (bill: any) => bill?.status === "overdue",
      );
      if (upcomingBills.length > 0) setFilter("upcoming");
      else if (recentPaidBills.length > 0) setFilter("paid");
      else if (overdueBills.length > 0) setFilter("overdue");
      else setFilter("all");
    }
  }, [bills]);
  const reminders = remindersQuery?.data ?? [];

  const refetchDashboard = async () => {
    try {
      const data: any = await billService.getDashboard();
      // billService.getDashboard() returns the dashboard object (not wrapped in `data`)
      setCalendarEvents(data?.calendarEvents ?? []);
      setRecentPaidBills(data?.recentPaidBills ?? []);
    } catch (error) {
      console.error("Dashboard refetch error", error);
    }
  };

  const createBillMutation = useMutation<Bill, Error, Bill>({
    mutationFn: (bill: Bill) => billService.createBill(bill),
    onSuccess: async () => {
      setBillModalOpen(false);
      setSelectedBill(null);
      await queryClient.invalidateQueries({ queryKey: ["bills"] });
      await queryClient.invalidateQueries({ queryKey: ["billSummary"] });
      await refetchDashboard();
    },
  });

  const updateBillMutation = useMutation<
    Bill,
    Error,
    { id: string; bill: Partial<Bill> }
  >({
    mutationFn: ({ id, bill }) =>
      billService.updateBill(selectedBill?._id || id, bill),
    onSuccess: async () => {
      setBillModalOpen(false);
      setSelectedBill(null);
      await queryClient.invalidateQueries({ queryKey: ["bills"] });
      await queryClient.invalidateQueries({ queryKey: ["billSummary"] });
      await refetchDashboard();
    },
  });

  const deleteBillMutation = useMutation<void, Error, string>({
    mutationFn: (id: string) => billService.deleteBill(id),
    onSuccess: async () => {
      setDeleteTarget(null);
      await queryClient.invalidateQueries({ queryKey: ["bills"] });
      await queryClient.invalidateQueries({ queryKey: ["billSummary"] });
      await refetchDashboard();
    },
  });

  const markPaidMutation = useMutation<
    Bill,
    Error,
    { id: string; paidDate: string }
  >({
    mutationFn: ({ id, paidDate }) =>
      billService.markBillPaid(id, { paidDate }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["bills"] });
      await queryClient.invalidateQueries({ queryKey: ["billSummary"] });
      await refetchDashboard();
    },
  });

  const skipBillMutation = useMutation<Bill, Error, string>({
    mutationFn: (id: string) => billService.skipBill(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["bills"] });
      await queryClient.invalidateQueries({ queryKey: ["billSummary"] });
      await refetchDashboard();
    },
  });

  const duplicateBillMutation = useMutation<Bill, Error, string>({
    mutationFn: (id: string) => billService.duplicateBill(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["bills"] });
      await queryClient.invalidateQueries({ queryKey: ["billSummary"] });
      await refetchDashboard();
    },
  });

  const createReminderMutation = useMutation<Reminder, Error, Reminder>({
    mutationFn: (reminder: Reminder) => billService.createReminder(reminder),
    onSuccess: async () => {
      setReminderModalOpen(false);
      setSelectedReminder(null);
      await queryClient.invalidateQueries({ queryKey: ["billReminders"] });
      await refetchDashboard();
    },
  });

  const updateReminderMutation = useMutation<
    Reminder,
    Error,
    { id: string; reminder: Partial<Reminder> }
  >({
    mutationFn: ({ id, reminder }) => billService.updateReminder(id, reminder),
    onSuccess: async () => {
      setReminderModalOpen(false);
      setSelectedReminder(null);
      await queryClient.invalidateQueries({ queryKey: ["billReminders"] });
      await refetchDashboard();
    },
  });

  const summaryCards = useMemo(
    () => [
      {
        icon: <CalendarDays size={22} />,
        label: t("bills.upcomingBillsLabel"),
        value: summaryData.upcomingBillsCount,
        badge: t("bills.live"),
        comparison: t("bills.next30Days"),
        variant: "income" as const,
        description: t("bills.paymentsWaiting"),
      },
      {
        icon: <CalendarDays size={22} />,
        label: t("bills.totalDue"),
        value: `₹${summaryData.totalDue?.toLocaleString()}`,
        badge: t("bills.open"),
        comparison: t("bills.acrossBills"),
        variant: "expense" as const,
        description: t("bills.amountDue"),
      },
      {
        icon: <Bell size={22} />,
        label: t("bills.overdueBills"),
        value: summaryData.overdueCount,
        badge: t("bills.urgent"),
        comparison: t("bills.payNow"),
        variant: "balance" as const,
        description: t("bills.latePayments"),
      },
      {
        icon: <Repeat size={22} />,
        label: t("bills.paidThisMonth"),
        value: summaryData.paidThisMonth,
        badge: t("bills.closed"),
        comparison: t("bills.monthlyTally"),
        variant: "savings" as const,
        description: t("bills.completedPayments"),
      },
      {
        icon: <ShieldCheck size={22} />,
        label: t("bills.autoPayEnabled"),
        value: summaryData.autoPayCount,
        badge: t("bills.auto"),
        comparison: t("bills.monthlyTally"),
        variant: "rate" as const,
        description: t("bills.automaticPayment"),
      },
    ],
    [summaryData, t],
  );

  const handleAddBill = () => {
    setSelectedBill(null);
    setBillModalOpen(true);
  };

  const handleAddReminder = () => {
    setSelectedReminder(null);
    setReminderModalOpen(true);
  };

  const handleEditBill = (bill: Bill) => {
    setSelectedBill(bill);
    setBillModalOpen(true);
  };

  const handleDeleteBill = (bill: Bill) => {
    setDeleteTarget(bill);
  };

  const handleMarkPaid = (bill: Bill) => {
    if (incomeLoading) return;

    if (backendIncome?.incomes?.length === 0) {
      setActionError(t("bills.addIncomeRequired"));
      return;
    }

    setActionError(null);
    setMarkPaidTarget(bill);
  };

  const handleSkipBill = (bill: Bill) => {
    skipBillMutation.mutate(bill.id);
  };

  const handleDuplicateBill = (bill: Bill) => {
    duplicateBillMutation.mutate(bill.id);
  };

  const handleSaveBill = (bill: Bill) => {
    if (selectedBill) {
      updateBillMutation.mutate({ id: bill.id, bill });
    } else {
      createBillMutation.mutate(bill);
    }
  };

  const handleSaveReminder = (reminder: Reminder) => {
    if (selectedReminder) {
      updateReminderMutation.mutate({ id: reminder.id, reminder });
    } else {
      createReminderMutation.mutate(reminder);
    }
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      deleteBillMutation.mutate(deleteTarget?._id);
    }
  };
  const chartData = summaryQuery?.data ?? [];
  const totalChartAmount =
    summaryQuery?.data?.reduce((sum: any, item: any) => sum + item.amount, 0) ??
    0;

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <section className="bills-page">
      <div className="page-header">
        <div>
          <p style={{ color: "var(--text)" }} className="eyebrow">
            {t("bills.title")}
          </p>
          <h1 style={{ color: "var(--ink)" }}>
            {t("bills.trackRecurringBills")}
          </h1>
        </div>

        <div className="hero-actions">
          <button
            type="button"
            className="button primary"
            onClick={handleAddReminder}
          >
            <Plus size={16} /> {t("bills.addReminder")}
          </button>
          <button
            type="button"
            className="button primary"
            onClick={handleAddBill}
          >
            <Plus size={16} /> {t("bills.addBill")}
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

      <SummaryCardsGrid summaryData={summaryCards} />

      <div className="bills-main">
        <div className="bills-left">
          <UpcomingBillsTable
            bills={bills ?? []}
            filter={filter}
            search={searchTerm}
            onSearchChange={setSearchTerm}
            onFilterChange={setFilter}
            onEdit={handleEditBill}
            onDelete={handleDeleteBill}
            onMarkPaid={handleMarkPaid}
            onSkip={handleSkipBill}
            onDuplicate={handleDuplicateBill}
          />

          <div className="bottom-panels" style={{ marginTop: "5px" }}>
            <BillSummaryChart data={chartData} total={totalChartAmount} />

            {/* <div className="recent-paid-panel" style={{ minWidth: 0 }}>
              <UpcomingBillsComponent
                showButton={false}
                title={t("bills.recentPaidBills")}
                bills={recentPaidBills}
                showStatusBadge={false}
              />
            </div> */}
          </div>
        </div>

        <div className="bills-right">
          <CalendarWidget events={bills ?? []} />
          <ReminderList
            reminders={
              reminders && reminders.length > 0
                ? reminders?.filter(
                    (reminder: any) => reminder?.billId?.status === "upcoming",
                  ) || []
                : []
            }
          />
        </div>
      </div>

      <BillFormModal
        open={isBillModalOpen}
        onClose={() => setBillModalOpen(false)}
        onSubmit={handleSaveBill}
        bill={selectedBill}
      />

      <ReminderModal
        bills={bills ?? []}
        open={isReminderModalOpen}
        onClose={() => setReminderModalOpen(false)}
        onSubmit={handleSaveReminder}
        reminder={selectedReminder}
      />
      {deleteTarget && (
        <DeleteConfirmModal
          title={t("bills.confirmDelete")}
          description={t("bills.bill")}
          onClose={() => setDeleteTarget(null)}
          handleSubmit={confirmDelete}
        />
      )}

      <MarkPaidModal
        open={Boolean(markPaidTarget)}
        bill={markPaidTarget}
        onClose={() => setMarkPaidTarget(null)}
        onConfirm={(data) => {
          if (markPaidTarget) {
            markPaidMutation.mutate({
              id: markPaidTarget._id,
              paidDate: data.paidDate,
            });
          }
          setMarkPaidTarget(null);
        }}
      />
    </section>
  );
}
