import { describe, expect, test } from "@jest/globals";
import {
  formatINR,
  normalizeFamilyWealthApiResponse,
} from "../../lib/wealth-data";
import {
  familyWealthReducer,
  initialFamilyWealthState,
  loadFamilyWealth,
} from "../../utils/familyWealthState";

type TestWealthResponse = {
  asOf: string;
  currency: string;
  family: {
    name: string;
    memberCount: number;
    totals: {
      liquidBalance: number | null;
      investedAmount: number;
      investmentCurrentValue: number;
      outstandingLoans: number;
      netWorth: number;
    };
    changeVsLastMonth: { amount: number | null; percent: number | null };
    allocation: {
      category: string;
      group: string;
      investedAmount: number;
      currentValue: number;
    }[];
    trend: {
      month: string;
      netWorth: number;
      liquid: number;
      investments: number;
    }[];
  };
  members: unknown[];
};

function validWealthResponse(): TestWealthResponse {
  return {
    asOf: "2026-12-11",
    currency: "INR",
    family: {
      name: "Test family",
      memberCount: 0,
      totals: {
        liquidBalance: 0,
        investedAmount: 0,
        investmentCurrentValue: 0,
        outstandingLoans: 0,
        netWorth: 0,
      },
      changeVsLastMonth: { amount: null, percent: null },
      allocation: [
        {
          category: "Cash",
          group: "LIQUID_CASH",
          investedAmount: 12,
          currentValue: 12,
        },
      ],
      trend: [
        { month: "Dec", netWorth: 0, liquid: 0, investments: 0 },
      ],
    },
    members: [],
  };
}

describe("family Wealth response handling", () => {
  test("starts in a loading state without financial data", () => {
    expect(initialFamilyWealthState).toEqual({ status: "loading" });
    expect(initialFamilyWealthState).not.toHaveProperty("data");
  });

  test("preserves a valid API response, including genuine zero values", async () => {
    const result = await loadFamilyWealth(() =>
      Promise.resolve({ data: validWealthResponse() }),
    );
    expect(result.status).toBe("success");
    if (result.status !== "success") throw new Error("Expected successful Wealth");
    const wealth = result.data;

    expect(wealth.family.totals).toMatchObject({
      liquidBalance: 0,
      investedAmount: 0,
      investmentCurrentValue: 0,
      outstandingLoans: 0,
      netWorth: 0,
    });
    expect(wealth.family.trend).toEqual([
      { month: "Dec", netWorth: 0, liquid: 0, investments: 0 },
    ]);
    expect(wealth.family.allocation[0]).toMatchObject({
      category: "Cash",
      investedAmount: 12,
      currentValue: 12,
    });
    expect(familyWealthReducer(initialFamilyWealthState, {
      type: "success",
      data: wealth,
    })).toEqual({ status: "success", data: wealth });
  });

  test("reports malformed or unavailable totals instead of substituting zeroes", async () => {
    await expect(
      loadFamilyWealth(() => Promise.resolve(null)),
    ).resolves.toMatchObject({ status: "error" });

    const response = validWealthResponse();
    response.family.totals.liquidBalance = null;
    const result = await loadFamilyWealth(() => Promise.resolve(response));
    expect(result).toMatchObject({ status: "error" });
    expect(formatINR(null)).toBe("—");
  });

  test("API failure cannot retain previously loaded Wealth data", async () => {
    const wealth = normalizeFamilyWealthApiResponse(validWealthResponse());
    const successfulState = familyWealthReducer(initialFamilyWealthState, {
      type: "success",
      data: wealth,
    });
    const failedLoad = await loadFamilyWealth(() =>
      Promise.reject(new Error("Wealth request failed")),
    );
    expect(failedLoad.status).toBe("error");
    if (failedLoad.status !== "error") throw new Error("Expected failed Wealth");
    const failedState = familyWealthReducer(successfulState, {
      type: "error",
      error: failedLoad.error,
    });

    expect(failedState.status).toBe("error");
    expect(failedState).not.toHaveProperty("data");
  });
});
