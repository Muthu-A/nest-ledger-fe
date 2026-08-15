import { useEffect, useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useIncome } from "../../hooks/useIncome";
import {
  Bell,
  CalendarDays,
  Repeat,
  ShieldCheck,
  Plus,
} from "lucide-react";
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
  const { backendIncome, loading: incomeLoading }:any = useIncome();
  const [recentPaidBills, setRecentPaidBills] = useState<Bill[]>([]);
  const [summaryData, setSummaryData] = useState<any>([]);

  const billsQuery = useBills();
  const remindersQuery: any = useBillReminders();
  const summaryQuery: any = useBillSummary();
  const queryClient = useQueryClient();
  const isLoading = summaryQuery.isLoading || billsQuery.isLoading || remindersQuery.isLoading;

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
  const bills: any = useMemo(() => billsQuery.data ?? [], [billsQuery.data]);
  const reminders = remindersQuery?.data ?? [];

  const refetchDashboard = async () => {
    try {
      const data: any = await billService.getDashboard();
      setCalendarEvents(data?.data?.calendarEvents ?? []);
      setRecentPaidBills(data?.data?.recentPaidBills ?? []);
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
        label: "Upcoming bills",
        value: summaryData.upcomingBillsCount,
        badge: "Live",
        comparison: "Next 30 days",
        variant: "income" as const,
        description: "Payments waiting to be completed",
      },
      {
        icon: <CalendarDays size={22} />,
        label: "Total due",
        value: `₹${summaryData.totalDue?.toLocaleString()}`,
        badge: "Open",
        comparison: "Across bills",
        variant: "expense" as const,
        description: "Amount due before next cycle",
      },
      {
        icon: <Bell size={22} />,
        label: "Overdue bills",
        value: summaryData.overdueCount,
        badge: "Urgent",
        comparison: "Pay now",
        variant: "balance" as const,
        description: "Late payments needing action",
      },
      {
        icon: <Repeat size={22} />,
        label: "Paid this month",
        value: summaryData.paidThisMonth,
        badge: "Closed",
        comparison: "Monthly tally",
        variant: "savings" as const,
        description: "Completed bill payments",
      },
      {
        icon: <ShieldCheck size={22} />,
        label: "Auto pay enabled",
        value: summaryData.autoPayCount,
        badge: "Auto",
        comparison: "Configured",
        variant: "rate" as const,
        description: "Bills set for automatic payment",
      },
    ],
    [summaryData],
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
      setActionError(
        "Please add income for this month before marking bills as paid.",
      );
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
    summaryQuery?.data?.reduce((sum, item) => sum + item.amount, 0) ?? 0;

    if (isLoading) {
        return <DashboardSkeleton />;
      }

  return (
    <section className="bills-page">
      <div className="page-header">
        <div>
          <p style={{ color: "var(--text)" }} className="eyebrow">Bills & Reminders</p>
          <h1 style={{ color: "var(--ink)" }}>
            Track recurring bills and never miss a payment.
          </h1>
        </div>

        <div className="hero-actions">
          <button
            type="button"
            className="button primary"
            onClick={handleAddReminder}
          >
            <Plus size={16} /> Add Reminder
          </button>
          <button
            type="button"
            className="button primary"
            onClick={handleAddBill}
          >
            <Plus size={16} /> Add Bill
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

            <div className="recent-paid-panel" style={{ minWidth: 0 }}>
              <UpcomingBillsComponent
                showButton={false}
                title="Recent paid bills"
                bills={recentPaidBills}
                showStatusBadge={false}
              />
            </div>
          </div>
        </div>

        <div className="bills-right">
          <CalendarWidget events={calendarEvents ?? []} />
          <ReminderList reminders={reminders&&reminders.length > 0 ? reminders?.filter((bill:any) => bill.billId.status === "upcoming") || [] : []} />
        </div>
      </div>

      <BillFormModal
        open={isBillModalOpen}
        onClose={() => setBillModalOpen(false)}
        onSubmit={handleSaveBill}
        bill={selectedBill}
      />

      <ReminderModal
        bills={bills.data ?? []}
        open={isReminderModalOpen}
        onClose={() => setReminderModalOpen(false)}
        onSubmit={handleSaveReminder}
        reminder={selectedReminder}
      />
      {deleteTarget && (
        <DeleteConfirmModal
          title="Confirm delete"
          description={`Bill`}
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
