import { afterEach, describe, expect, jest, test } from "@jest/globals";
import { reportService } from "../../services/reportService";
import {
  formatDateOnly,
  getBusinessMonth,
  getBusinessPeriod,
  getDefaultReportRange,
  getMonthlyReportRange,
} from "../../utils/reportingPeriod";
import {
  getCurrentMonth,
  setCurrentMonth,
} from "../../utils/monthTracker";
import { resolveBusinessYear } from "../../utils/reportingPeriod";

function formatMonthInTimeZone(instant: string, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date(instant));
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  return `${year}-${month}`;
}

describe("reporting period dates", () => {
  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  test("formats the first and last days of a month and year boundary", () => {
    expect(formatDateOnly(2026, 7, 1)).toBe("2026-07-01");
    expect(formatDateOnly(2026, 12, 31)).toBe("2026-12-31");
    expect(formatDateOnly(2027, 1, 1)).toBe("2027-01-01");
  });

  test("builds six-month selected-month ranges across December and January", () => {
    expect(getMonthlyReportRange("2026-12")).toEqual({
      startDate: "2026-07-01",
      endDate: "2026-12-31",
    });
    expect(getMonthlyReportRange("2027-01")).toEqual({
      startDate: "2026-08-01",
      endDate: "2027-01-31",
    });
  });

  test("uses the Asia/Kolkata month and year regardless of browser timezone", () => {
    const cases = [
      {
        instant: "2026-11-30T19:00:00Z",
        monthKey: "2026-12",
        year: "2026",
      },
      {
        instant: "2026-12-31T18:45:00Z",
        monthKey: "2027-01",
        year: "2027",
      },
    ];

    for (const timezone of ["UTC", "Asia/Kolkata", "America/Los_Angeles"]) {
      for (const testCase of cases) {
        expect(formatMonthInTimeZone(testCase.instant, timezone)).not.toBe(
          undefined,
        );
        expect(getBusinessPeriod(new Date(testCase.instant))).toMatchObject({
          monthKey: testCase.monthKey,
          year: testCase.year,
        });
      }
    }
    expect(formatMonthInTimeZone(cases[0].instant, "UTC")).toBe("2026-11");
    expect(formatMonthInTimeZone(cases[0].instant, "America/Los_Angeles")).toBe(
      "2026-11",
    );
    expect(formatMonthInTimeZone(cases[0].instant, "Asia/Kolkata")).toBe(
      "2026-12",
    );
    expect(formatMonthInTimeZone(cases[1].instant, "Asia/Kolkata")).toBe(
      "2027-01",
    );
  });

  test("preserves manually selected months in the socket month tracker", () => {
    const originalMonth = getCurrentMonth();
    setCurrentMonth("2026-11");
    expect(getCurrentMonth()).toBe("2026-11");
    setCurrentMonth(originalMonth);
  });

  test("preserves manually selected years and uses the business year by default", () => {
    expect(
      resolveBusinessYear("2025", new Date("2026-12-31T18:45:00Z")),
    ).toBe("2025");
    expect(resolveBusinessYear(undefined, new Date("2026-12-31T18:45:00Z"))).toBe(
      "2027",
    );
  });

  test.each([
    ["2026-11-30T19:00:00Z", "2026-12"],
    ["2026-12-31T18:45:00Z", "2027-01"],
  ])("uses the business month for shared defaults at %s", (instant, expected) => {
    expect(getBusinessMonth(new Date(instant))).toBe(expected);
  });

  test("sends selected-month query parameters exactly", async () => {
    const fetchMock = jest.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ success: true, data: { breakdown: [] } })),
    );
    const { startDate, endDate } = getMonthlyReportRange("2026-12");
    await reportService.getSummary(startDate, endDate, "month");

    const requestUrl = new URL(String(fetchMock.mock.calls[0][0]));
    expect(requestUrl.pathname).toBe("/api/reports/summary");
    expect(requestUrl.searchParams.get("startDate")).toBe("2026-07-01");
    expect(requestUrl.searchParams.get("endDate")).toBe("2026-12-31");
    expect(requestUrl.searchParams.get("groupBy")).toBe("month");
  });

  test("sends the Asia/Kolkata socket-refetch date range as query parameters", async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2026-12-11T17:47:36.002Z"));
    const fetchMock = jest.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ success: true, data: { breakdown: [] } })),
    );

    try {
      await reportService.getAll();

      const requestUrl = new URL(String(fetchMock.mock.calls[0][0]));
      expect(requestUrl.pathname).toBe("/api/reports/summary");
      expect(requestUrl.searchParams.get("startDate")).toBe("2026-06-11");
      expect(requestUrl.searchParams.get("endDate")).toBe("2026-12-11");
      expect(requestUrl.searchParams.get("groupBy")).toBe("month");
      expect(getDefaultReportRange(new Date("2026-12-11T17:47:36.002Z"))).toEqual({
        startDate: "2026-06-11",
        endDate: "2026-12-11",
      });
    } finally {
      jest.useRealTimers();
    }
  });
});
