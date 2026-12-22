const BUSINESS_TIME_ZONE = "Asia/Kolkata";

export interface BusinessPeriod {
  year: string;
  month: number;
  day: number;
  monthKey: string;
  date: string;
}

function pad2(value: number) {
  return String(value).padStart(2, "0");
}

const businessDateFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: BUSINESS_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function formatDateOnly(year: number, month: number, day: number) {
  const daysInMonth = [
    31,
    year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  if (
    !Number.isInteger(year) ||
    year < 0 ||
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12 ||
    !Number.isInteger(day) ||
    day < 1 ||
    day > daysInMonth[month - 1]
  ) {
    throw new RangeError("Invalid calendar date");
  }

  return `${String(year).padStart(4, "0")}-${pad2(month)}-${pad2(day)}`;
}

export function getBusinessPeriod(now: Date = new Date()): BusinessPeriod {
  const parts = businessDateFormatter.formatToParts(now);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const day = Number(parts.find((part) => part.type === "day")?.value);

  if (!year || !Number.isInteger(month) || !Number.isInteger(day)) {
    throw new RangeError("Unable to determine Asia/Kolkata business period");
  }

  const numericYear = Number(year);
  return {
    year,
    month,
    day,
    monthKey: `${year}-${pad2(month)}`,
    date: formatDateOnly(numericYear, month, day),
  };
}

export function resolveBusinessYear(
  selectedYear?: string,
  now: Date = new Date(),
) {
  return selectedYear ?? getBusinessPeriod(now).year;
}

export function getBusinessMonth(now: Date = new Date()) {
  return getBusinessPeriod(now).monthKey;
}

export function getMonthlyReportRange(
  month?: string,
  now: Date = new Date(),
) {
  const selectedMonth = month ?? getBusinessPeriod(now).monthKey;
  const match = /^(\d{4})-(\d{2})$/.exec(selectedMonth);

  if (!match) {
    throw new RangeError("Invalid reporting month");
  }

  const year = Number(match[1]);
  const monthNumber = Number(match[2]);
  if (monthNumber < 1 || monthNumber > 12) {
    throw new RangeError("Invalid reporting month");
  }

  const startMonthIndex = year * 12 + monthNumber - 1 - 5;
  const startYear = Math.floor(startMonthIndex / 12);
  const startMonth = (startMonthIndex % 12) + 1;
  const endDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();

  return {
    startDate: formatDateOnly(startYear, startMonth, 1),
    endDate: formatDateOnly(year, monthNumber, endDay),
  };
}

export function getDefaultReportRange(now: Date = new Date()) {
  const period = getBusinessPeriod(now);
  const startDate = new Date(
    Date.UTC(Number(period.year), period.month - 1, period.day),
  );
  startDate.setUTCMonth(startDate.getUTCMonth() - 6);

  return {
    startDate: formatDateOnly(
      startDate.getUTCFullYear(),
      startDate.getUTCMonth() + 1,
      startDate.getUTCDate(),
    ),
    endDate: period.date,
  };
}
