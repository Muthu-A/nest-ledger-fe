export interface Expense {
  createdByName?: string;
  id: string
  category: string
  subCategory: string
  amount: number
  date: string
  notes?: string
}
