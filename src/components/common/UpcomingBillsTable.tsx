import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Search } from "lucide-react";
import dayjs from "dayjs";
import type { Bill } from "../../types/bill";
import StatusBadge from "./StatusBadge";
import ActionMenu from "./ActionMenu";
import EmptyStateCard from "./EmptyStateCard";
import { formatDate } from "../../utils/helpers";
import {
  Zap,
  Wifi,
  Droplets,
  Home,
  CreditCard,
  Smartphone,
  Tv,
  Car,
  GraduationCap,
  HeartPulse,
  Shield,
  ShoppingBag,
  Receipt,
} from "lucide-react";

const billIcons: Record<string, JSX.Element> = {
  electricity: <Zap size={20} />,
  power: <Zap size={20} />,
  internet: <Wifi size={20} />,
  wifi: <Wifi size={20} />,
  water: <Droplets size={20} />,
  gas: <Zap size={20} />,
  home: <Home size={20} />,
  rent: <Home size={20} />,
  credit: <CreditCard size={20} />,
  "credit card": <CreditCard size={20} />,
  mobile: <Smartphone size={20} />,
  phone: <Smartphone size={20} />,
  recharge: <Smartphone size={20} />,
  ott: <Tv size={20} />,
  netflix: <Tv size={20} />,
  hotstar: <Tv size={20} />,
  prime: <Tv size={20} />,
  fuel: <Car size={20} />,
  petrol: <Car size={20} />,
  education: <GraduationCap size={20} />,
  medical: <HeartPulse size={20} />,
  insurance: <Shield size={20} />,
  shopping: <ShoppingBag size={20} />,
};

const getBillIcon = (bill: Bill) => {
  const value = `${bill.name} ${bill.category}`.toLowerCase();

  for (const key in billIcons) {
    if (value.includes(key)) {
      return billIcons[key];
    }
  }

  return <Receipt size={20} />;
};

interface UpcomingBillsTableProps {
  bills: Bill[];
  filter: "upcoming" | "paid" | "overdue" | "all";
  search: string;
  onSearchChange: (value: string) => void;
  onFilterChange: (status: "upcoming" | "paid" | "overdue" | "all") => void;
  onEdit: (bill: Bill) => void;
  onDelete: (bill: Bill) => void;
  onMarkPaid: (bill: Bill) => void;
  onSkip: (bill: Bill) => void;
  onDuplicate: (bill: Bill) => void;
}

export default function UpcomingBillsTable({
  bills = [],
  filter,
  search,
  onSearchChange,
  onFilterChange,
  onEdit,
  onDelete,
  onMarkPaid,
  onSkip,
  onDuplicate,
}: UpcomingBillsTableProps) {
  const { t } = useTranslation();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const filterOptions: Array<{
    label: string;
    value: UpcomingBillsTableProps["filter"];
  }> = [
    { label: t("bills.upcoming"), value: "upcoming" },
    { label: t("bills.paid"), value: "paid" },
    { label: t("bills.overdue"), value: "overdue" },
    { label: t("bills.all"), value: "all" },
  ];
  const filteredBills =
    Array.isArray(bills) && bills.length > 0
      ? bills
          .filter((bill): bill is Bill => bill != null)
          .filter((bill) =>
            filter === "all" ? true : bill?.status?.toLowerCase() === filter,
          )
          ?.filter(
            (bill) =>
              bill?.name?.toLowerCase()?.includes(search.toLowerCase()) ||
              bill?.category?.toLowerCase()?.includes(search.toLowerCase()),
          )
          .sort(
            (a, b) =>
              new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
          )
      : [];

  const getDueRelative = (date?: string) => {
    if (!date) return "-";
    const due = dayjs(date).startOf("day");
    const today = dayjs().startOf("day");
    const diff = due.diff(today, "day");

    if (diff === 0) return t("bills.today");
    if (diff === 1) return t("bills.byTomorrow");
    if (diff > 1) return t("bills.inDays", { count: diff });
    const overdue = Math.abs(diff);
    return overdue === 1
      ? t("bills.dayOverdue")
      : t("bills.daysOverdue", { count: overdue });
  };

  return (
    <section className="panel upcoming-bills-panel">
      <div className="panel-header panel-header-with-actions">
        <div>
          <h3>{t("bills.upcomingBills")}</h3>
        </div>
        <div className="table-controls">
          <div className="search-box">
            <Search size={18} />
            <input
              type="search"
              placeholder={t("bills.searchBillOrCategory")}
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="filter-chip-row">
        {filterOptions.map((item) => (
          <button
            key={item.value}
            type="button"
            className={item.value === filter ? "chip chip-active" : "chip"}
            onClick={() => onFilterChange(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {filteredBills.length === 0 && (
        <EmptyStateCard variant="bills" showButton={false} />
      )}

      {filteredBills.length > 0 && (
        <div className="table-scroll">
          <table className="bills-table">
            <thead>
              <tr>
                <th>{t("bills.bill")}</th>
                <th>{t("bills.category")}</th>
                <th>{t("bills.amount")}</th>
                <th>{t("bills.dueDate")}</th>
                <th>{t("bills.reminder")}</th>
                <th>{t("bills.status")}</th>
                <th>{t("bills.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {filteredBills.map((bill, index) => (
                <tr key={String(bill?._id ?? bill?.id ?? `bill-${index}`)} className="table-row-hover">
                  <td>
                    <div className="bill-name-cell">
                      <div className="bill-icon-circle">
                        {bill.icon ?? getBillIcon(bill)}
                      </div>
                      <div>
                        <strong>
                          {bill?.title?.replace(/\b\w/g, (c) => c.toUpperCase())}
                        </strong>
                        <div className="bill-frequency">
                          {bill?.frequency?.replace(/\b\w/g, (c) =>
                            c.toUpperCase(),
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    {bill?.category?.replace(/\b\w/g, (c) => c.toUpperCase())}
                  </td>
                  <td>₹{bill?.amount?.toLocaleString()}</td>
                  <td>
                    <div>{formatDate(bill?.dueDate)}</div>
                    <div className="due-relative" aria-hidden>
                      {getDueRelative(bill?.dueDate)}
                    </div>
                  </td>
                  <td>{bill?.reminder ?? "-"}</td>
                  <td>
                    <StatusBadge status={bill?.status} />
                  </td>
                  <td>
                    {bill?.status === "paid" ? (
                      "-"
                    ) : (
                      <ActionMenu
                        open={openMenuId === bill.id}
                        onToggle={() => {
                          if (openMenuId === bill.id) {
                            setOpenMenuId(null);
                          } else {
                            setOpenMenuId(bill.id);
                          }
                        }}
                        onEdit={() => onEdit(bill)}
                        onDelete={() => onDelete(bill)}
                        onMarkPaid={() => onMarkPaid(bill)}
                        onSkip={() => onSkip(bill)}
                        onDuplicate={() => onDuplicate(bill)}
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
