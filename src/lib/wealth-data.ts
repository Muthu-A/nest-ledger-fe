export type AssetGroup = "liquid" | "precious" | "deposits" | "market" | "govt" | "property";

export interface AllocationEntry {
  category: string;
  group: AssetGroup;
  investedAmount: number;
  currentValue: number;
  stale?: boolean;
}

export interface MemberWealth {
  userId: string;
  name: string;
  initials: string;
  role: "Owner" | "Member";
  liquidBalance: number;
  investmentCurrentValue: number;
  outstandingLoans: number;
  netWorth: number;
  allocation: { category: string; currentValue: number }[];
}

export interface HoldingByCategory {
  category: string;
  label?: string;
  group?: string;
  invested: number;
  currentValue: number;
  gainLoss?: number;
  gainLossPercentage?: number;
  valuationStatus?: string;
  stale?: boolean;
  [key: string]: unknown;
}

export interface FamilyWealth {
  asOf: string;
  currency: string;
  family: {
    name: string;
    memberCount: number;
    totals: {
      liquidBalance: number;
      investedAmount: number;
      investmentCurrentValue: number;
      unrealisedGain: number;
      outstandingLoans: number;
      netWorth: number;
    };
    changeVsLastMonth: { amount: number | null; percent: number | null };
    allocation: AllocationEntry[];
    trend: { month: string; netWorth: number; liquid: number; investments: number }[];
  };
  members: MemberWealth[];
  holdingsByCategory: HoldingByCategory[];
}

export const groupLabels: Record<AssetGroup, string> = {
  liquid: "Liquid cash",
  precious: "Precious metals",
  deposits: "Deposits",
  market: "Market linked",
  govt: "Govt schemes",
  property: "Real estate",
};

export const groupColorVar: Record<AssetGroup, string> = {
  liquid: "var(--chart-1)",
  precious: "var(--chart-2)",
  deposits: "var(--chart-3)",
  market: "var(--chart-4)",
  govt: "var(--chart-5)",
  property: "var(--chart-6)",
};

const API_GROUP_MAP: Record<string, AssetGroup> = {
  REAL_ESTATE: "property",
  MARKET_LINKED: "market",
  LIQUID_CASH: "liquid",
  GOVT_SCHEMES: "govt",
  PRECIOUS_METALS: "precious",
  DEPOSITS: "deposits",
  OTHER: "liquid",
};

function parseNumber(value: unknown): number | undefined {
  if (
    (typeof value !== "number" && typeof value !== "string") ||
    (typeof value === "string" && value.trim() === "")
  ) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function requiredNumber(value: unknown, field: string) {
  const parsed = parseNumber(value);
  if (parsed === undefined) {
    throw new Error(`Invalid Wealth response: ${field} must be a number`);
  }
  return parsed;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeApiGroup(value: unknown): AssetGroup {
  const raw = String(value ?? "").toUpperCase();
  return API_GROUP_MAP[raw] ?? "liquid";
}

export function normalizeFamilyWealthApiResponse(payload: unknown): FamilyWealth {
  const apiResponse =
    isRecord(payload) && "data" in payload
      ? payload.data
      : payload;

  if (!isRecord(apiResponse) || !isRecord(apiResponse.family)) {
    throw new Error("Invalid Wealth response: family data is missing");
  }

  const summary = apiResponse;
  const familyInfo = apiResponse.family;
  if (!isRecord(familyInfo.totals)) {
    throw new Error("Invalid Wealth response: family totals are missing");
  }

  const totals = familyInfo.totals;
  if (
    (summary.holdingsByCategory != null &&
      !Array.isArray(summary.holdingsByCategory)) ||
    (familyInfo.allocation != null && !Array.isArray(familyInfo.allocation))
  ) {
    throw new Error("Invalid Wealth response: allocations are malformed");
  }

  const rawAllocations = Array.isArray(summary.holdingsByCategory)
    ? summary.holdingsByCategory
    : Array.isArray(familyInfo.allocation)
      ? familyInfo.allocation
      : [];

  const liquidBalance = requiredNumber(totals.liquidBalance, "liquidBalance");
  const investedAmount = requiredNumber(totals.investedAmount, "investedAmount");
  const investmentCurrentValue = requiredNumber(
    totals.investmentCurrentValue,
    "investmentCurrentValue",
  );
  const outstandingLoans = requiredNumber(
    totals.outstandingLoans,
    "outstandingLoans",
  );
  const netWorth =
    totals.netWorth == null
      ? liquidBalance + investmentCurrentValue - outstandingLoans
      : requiredNumber(totals.netWorth, "netWorth");
  const unrealisedGain =
    totals.unrealisedGain == null
      ? investmentCurrentValue - investedAmount
      : requiredNumber(totals.unrealisedGain, "unrealisedGain");

  const allocation: AllocationEntry[] = rawAllocations.map((value, index) => {
    if (!isRecord(value)) {
      throw new Error(`Invalid Wealth response: allocation ${index} is malformed`);
    }

    const entry = value;
    const group = normalizeApiGroup(entry.group ?? entry.category ?? "OTHER");
    const category = String(entry.label ?? entry.category ?? groupLabels[group]);
    return {
      category,
      group,
      investedAmount: requiredNumber(
        entry.invested ?? entry.investedAmount ?? entry.value,
        `allocation ${index} invested amount`,
      ),
      currentValue: requiredNumber(
        entry.currentValue ?? entry.value,
        `allocation ${index} current value`,
      ),
      stale: String(entry.valuationStatus ?? "").toUpperCase() === "STALE",
    };
  });

  if (familyInfo.trend != null && !Array.isArray(familyInfo.trend)) {
    throw new Error("Invalid Wealth response: trend is malformed");
  }

  const trend = Array.isArray(familyInfo.trend)
    ? familyInfo.trend.map((value, index) => {
        if (!isRecord(value)) {
          throw new Error(`Invalid Wealth response: trend point ${index} is malformed`);
        }

        return {
          month: String(value.month ?? "Current"),
          netWorth: requiredNumber(value.netWorth, `trend point ${index} netWorth`),
          liquid: requiredNumber(value.liquid, `trend point ${index} liquid`),
          investments: requiredNumber(
            value.investments,
            `trend point ${index} investments`,
          ),
        };
      })
    : [];

  const holdingsByCategory: HoldingByCategory[] = rawAllocations.map(
    (value, index) => {
      if (!isRecord(value)) {
        throw new Error(`Invalid Wealth response: holding ${index} is malformed`);
      }

      const entry = value;
      return {
        ...entry,
        category: String(entry.category ?? entry.label ?? "OTHER"),
        label: typeof entry.label === "string" ? entry.label : undefined,
        group: typeof entry.group === "string" ? entry.group : undefined,
        invested: requiredNumber(
          entry.invested ?? entry.investedAmount ?? entry.value,
          `holding ${index} invested amount`,
        ),
        currentValue: requiredNumber(
          entry.currentValue ?? entry.value,
          `holding ${index} current value`,
        ),
        gainLoss:
          entry.gainLoss == null
            ? undefined
            : requiredNumber(entry.gainLoss, `holding ${index} gain/loss`),
        gainLossPercentage:
          entry.gainLossPercentage == null
            ? undefined
            : requiredNumber(
                entry.gainLossPercentage,
                `holding ${index} gain/loss percentage`,
              ),
        valuationStatus:
          typeof entry.valuationStatus === "string"
            ? entry.valuationStatus
            : undefined,
        stale: String(entry.valuationStatus ?? "").toUpperCase() === "STALE",
      };
    },
  );

  const members: MemberWealth[] = Array.isArray(summary.members)
    ? summary.members.flatMap((value, index) => {
        if (!isRecord(value)) return [];

        const member = value;
        const financialValues = [
          parseNumber(member.liquidBalance),
          parseNumber(member.assets ?? member.investmentCurrentValue),
          parseNumber(member.liabilities ?? member.outstandingLoans),
          parseNumber(member.netWorthContribution ?? member.netWorth),
        ];
        const [
          liquidBalance,
          investmentCurrentValue,
          outstandingLoans,
          netWorth,
        ] = financialValues;
        if (
          liquidBalance === undefined ||
          investmentCurrentValue === undefined ||
          outstandingLoans === undefined ||
          netWorth === undefined
        ) {
          return [];
        }

        const name = String(member.name ?? `Member ${index + 1}`);
        const initials =
          name
            .split(" ")
            .map((part) => part[0])
            .join("")
            .slice(0, 2)
            .toUpperCase() || "F";

        return [
          {
            userId: String(member.memberId ?? member.userId ?? `member-${index + 1}`),
            name,
            initials,
            role: "Member" as const,
            liquidBalance,
            investmentCurrentValue,
            outstandingLoans,
            netWorth,
            allocation: [],
          },
        ];
      })
    : [];
  const changeVsLastMonth = isRecord(familyInfo.changeVsLastMonth)
    ? familyInfo.changeVsLastMonth
    : {};

  return {
    asOf: String(summary.asOf ?? ""),
    currency: String(summary.currency ?? "INR"),
    family: {
      name: String(familyInfo.name ?? "Family"),
      memberCount: requiredNumber(
        familyInfo.memberCount ?? (Array.isArray(summary.members) ? summary.members.length : 0),
        "memberCount",
      ),
      totals: {
        liquidBalance,
        investedAmount,
        investmentCurrentValue,
        unrealisedGain,
        outstandingLoans,
        netWorth,
      },
      changeVsLastMonth: {
        amount:
          changeVsLastMonth.amount == null
            ? null
            : requiredNumber(changeVsLastMonth.amount, "change amount"),
        percent:
          changeVsLastMonth.percent == null
            ? null
            : requiredNumber(changeVsLastMonth.percent, "change percent"),
      },
      allocation,
      trend,
    },
    holdingsByCategory,
    members,
  };
}

export function formatINR(value: number | null | undefined, compact = false) {
  if (value == null || !Number.isFinite(value)) return "—";

  const numericValue = Object.is(value, -0) || Math.abs(value) < 0.5
    ? 0
    : value;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
    notation: compact ? "compact" : "standard",
  }).format(numericValue);
}
