/**
 * Global month tracker for socket event handling
 * Keeps track of the selected month so refetch actions use the correct month
 */
import { getBusinessMonth } from "./reportingPeriod";

let currentMonth = getBusinessMonth()

export function setCurrentMonth(month: string) {
  currentMonth = month
}

export function getCurrentMonth(): string {
  return currentMonth
}

export function initializeMonthTracker(monthValue: string) {
  currentMonth = monthValue
}
