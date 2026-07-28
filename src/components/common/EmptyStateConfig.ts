import BudgetImage from "../../assets/budget.svg";
import BillsImage from "../../assets/bills.svg";
import GoalsImage from "../../assets/goals.svg";
import TransactionImage from "../../assets/transactions.svg";
import ReportImage from "../../assets/reports.svg";
// import FamilyImage from "../../assets/family.svg";
import IncomeImage from "../../assets/income.svg";
import ExpenseImage from "../../assets/expenses.svg";

export type EmptyStateVariant =
  | "budget"
  | "bills"
  | "goals"
  | "transactions"
  | "reports"
  | "family"
  | "income"
  | "expenses";

export const EMPTY_STATE = {
  budget: {
    image: BudgetImage,
    title: "No Budget Found",
    description:
      "Create your first monthly budget to start tracking your spending.",
    action: "Create Budget",
    color: "#16a34a",
  },

  bills: {
    image: BillsImage,
    title: "No Upcoming Bills",
    description:
      "No upcoming bills. Add your utility or EMI reminders.",
    action: "Add Bill",
    color: "#f59e0b",
  },

  reminders: {
    image: BillsImage,
    title: "No Upcoming Reminders",
    description:
      "No upcoming reminders. Add your utility or EMI reminders.",
    action: "Add Bill",
    color: "#84dbf6",
  },

  billsCategory: {
    image: BillsImage,
    title: "No Category Found",
    description:
      "No categories found. Add your utility or EMI reminders.",
    action: "Add Bill",
    color: "#84dbf6",
  },

  goals: {
    image: GoalsImage,
    title: "No Goals Yet",
    description:
      "Start saving by creating your first financial goal.",
    action: "Create Goal",
    color: "#8b5cf6",
  },

  transactions: {
    image: TransactionImage,
    title: "No Transactions",
    description:
      "Income and expense entries will appear here.",
    action: "Add Transaction",
    color: "#2563eb",
  },

  reports: {
    image: ReportImage,
    title: "No Reports",
    description:
      "Reports will be generated once transactions are available.",
    action: "Refresh",
    color: "#ec4899",
  },

  // family: {
  //   image: FamilyImage,
  //   title: "No Family Members",
  //   description:
  //     "Invite your family members to start managing expenses together.",
  //   action: "Invite Member",
  //   color: "#0ea5e9",
  // },

  income: {
    image: IncomeImage,
    title: "No Income Added",
    description:
      "Record your salary or other income sources.",
    action: "Add Income",
    color: "#22c55e",
  },

  expenses: {
    image: ExpenseImage,
    title: "No Expenses",
    description:
      "Track every expense to understand your spending.",
    action: "Add Expense",
    color: "#ef4444",
  },
};