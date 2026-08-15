export interface Expense {
  createdByName?: string;
  _id: string
  category: string
  subCategory: string
  amount: number
  date: string
  notes?: string
}
