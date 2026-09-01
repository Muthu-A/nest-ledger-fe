export interface Bill {
  _id: string;
  id: string;
  name: string;
  category: string;
  amount: number;
  dueDate: string;
  reminder: string;
  status: "upcoming" | "paid" | "overdue";
  autoPay: boolean;
  recurring: boolean;
  frequency: "Monthly" | "Weekly" | "Yearly" | "Custom";
  notes?: string;
  paidDate?: string;
  icon?: string;
  title?: string;
  daysBefore?: number;
}

export interface Reminder {
  id: string;
  billName: string;
  billId?: string;
  amount: number;
  dueDate: string;
  reminderType: "push";
  reminderDays?: number;
  reminderTime: string;
  pushNotification: boolean;
  email: boolean;
  sms: boolean;
  repeat: boolean;
  status: "Active" | "Sent" | "Pending";
  daysBefore?: number;
}

export interface BillCategoryBreakdown {
  name: string;
  value: number;
  percentage: number;
  amount: number;
}

export interface PaidBillRecord {
  id: string;
  name: string;
  amount: number;
  paidDate: string;
  category: string;
}

export interface BillSummary {
  upcomingCount: number;
  totalDue: number;
  overdueCount: number;
  paidThisMonth: number;
  autoPayEnabled: number;
  categoryBreakdown: BillCategoryBreakdown[];
  recentPaidBills: PaidBillRecord[];
  dueDate?:any;
  calendarEvents: {
    paidDate: string;
    date: string;
    status: "Paid" | "Overdue" | "Reminder" | "Upcoming";
    billName?: string;
  }[];
}
