/**
 * Mock shape mirroring the `GET /api/family/{familyId}/wealth` contract.
 * The app now normalizes the real `/wealth/summary` payload into this same shape.
 */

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

function asNumber(value: unknown, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function normalizeApiGroup(value: unknown): AssetGroup {
  const raw = String(value ?? "").toUpperCase();
  return API_GROUP_MAP[raw] ?? "liquid";
}

export function normalizeFamilyWealthApiResponse(payload: unknown): FamilyWealth {
  const apiResponse =
    payload && typeof payload === "object" && "data" in (payload as Record<string, unknown>)
      ? (payload as Record<string, unknown>).data
      : payload;

  if (!apiResponse || typeof apiResponse !== "object") return familyWealth;

  const summary = apiResponse as Record<string, any>;
  const familyInfo = (summary.family ?? {}) as Record<string, any>;
  const totals = (familyInfo.totals ?? {}) as Record<string, any>;
  const rawAllocations = Array.isArray(summary.holdingsByCategory)
    ? summary.holdingsByCategory
    : Array.isArray(familyInfo.allocation)
      ? familyInfo.allocation
      : [];

  const allocation: AllocationEntry[] = rawAllocations.map((entry: Record<string, any>) => {
    const group = normalizeApiGroup(entry.group ?? entry.category ?? "OTHER");
    const category = String(entry.label ?? entry.category ?? groupLabels[group]);
    return {
      category,
      group,
      investedAmount: asNumber(entry.invested ?? entry.investedAmount ?? entry.value ?? 0),
      currentValue: asNumber(entry.currentValue ?? entry.value ?? 0),
      stale: String(entry.valuationStatus ?? "").toUpperCase() === "STALE",
    };
  });

  const investedAmount = asNumber(totals.investedAmount ?? 0);
  const investmentCurrentValue = asNumber(totals.investmentCurrentValue ?? 0);
  const liquidBalance = asNumber(totals.liquidBalance ?? 0);
  const outstandingLoans = asNumber(totals.outstandingLoans ?? 0);
  const netWorth = asNumber(totals.netWorth ?? liquidBalance + investmentCurrentValue - outstandingLoans);
  const changeVsLastMonth = (familyInfo.changeVsLastMonth ?? {}) as Record<string, any>;

  const trend = Array.isArray(familyInfo.trend) && familyInfo.trend.length > 0
    ? familyInfo.trend.map((point: Record<string, any>) => ({
        month: String(point.month ?? "Current"),
        netWorth: asNumber(point.netWorth ?? netWorth),
        liquid: asNumber(point.liquid ?? liquidBalance),
        investments: asNumber(point.investments ?? investmentCurrentValue),
      }))
    : [
        {
          month: "Current",
          netWorth,
          liquid: liquidBalance,
          investments: investmentCurrentValue,
        },
      ];

  const holdingsByCategory: HoldingByCategory[] = rawAllocations.map((entry: Record<string, any>) => ({
    ...entry,
    category: String(entry.category ?? entry.label ?? "OTHER"),
    label: typeof entry.label === "string" ? entry.label : undefined,
    group: typeof entry.group === "string" ? entry.group : undefined,
    invested: asNumber(entry.invested ?? entry.investedAmount ?? entry.value ?? 0),
    currentValue: asNumber(entry.currentValue ?? entry.value ?? 0),
    gainLoss: entry.gainLoss == null
      ? undefined
      : asNumber(entry.gainLoss),
    gainLossPercentage: entry.gainLossPercentage == null
      ? undefined
      : asNumber(entry.gainLossPercentage),
    valuationStatus: typeof entry.valuationStatus === "string" ? entry.valuationStatus : undefined,
    stale: String(entry.valuationStatus ?? "").toUpperCase() === "STALE",
  }));

  return {
    asOf: String(summary.asOf ?? new Date().toISOString()),
    currency: String(summary.currency ?? "INR"),
    family: {
      name: String(familyInfo.name ?? "Family"),
      memberCount: asNumber(familyInfo.memberCount ?? (Array.isArray(summary.members) ? summary.members.length : 0)),
      totals: {
        liquidBalance,
        investedAmount,
        investmentCurrentValue,
        unrealisedGain: asNumber(totals.unrealisedGain ?? investmentCurrentValue - investedAmount),
        outstandingLoans,
        netWorth,
      },
      changeVsLastMonth: {
        amount: changeVsLastMonth.amount == null ? null : asNumber(changeVsLastMonth.amount),
        percent: changeVsLastMonth.percent == null ? null : asNumber(changeVsLastMonth.percent),
      },
      allocation,
      trend,
    },
    holdingsByCategory,
    members: Array.isArray(summary.members)
      ? summary.members.map((member: Record<string, any>, index: number) => {
          const name = String(member.name ?? `Member ${index + 1}`);
          const initials = name
            .split(" ")
            .map((part) => part[0])
            .join("")
            .slice(0, 2)
            .toUpperCase() || "F";

          return {
            userId: String(member.memberId ?? member.userId ?? `member-${index + 1}`),
            name,
            initials,
            role: "Member" as const,
            liquidBalance: asNumber(member.liquidBalance ?? 0),
            investmentCurrentValue: asNumber(member.assets ?? member.investmentCurrentValue ?? 0),
            outstandingLoans: asNumber(member.liabilities ?? member.outstandingLoans ?? 0),
            netWorth: asNumber(member.netWorthContribution ?? member.netWorth ?? 0),
            allocation: [],
          };
        })
      : [],
  };
}

const allocation: AllocationEntry[] = [
  { category: "Savings balance", group: "liquid", investedAmount: 28800, currentValue: 28800 },
  { category: "Gold", group: "precious", investedAmount: 16000, currentValue: 17365 },
  { category: "Fixed Deposit", group: "deposits", investedAmount: 10500, currentValue: 11038 },
  { category: "Recurring Deposit", group: "deposits", investedAmount: 5000, currentValue: 5142 },
  { category: "Mutual Funds", group: "market", investedAmount: 24000, currentValue: 29610 },
  { category: "SIP", group: "market", investedAmount: 18000, currentValue: 20940 },
  { category: "Bonds", group: "market", investedAmount: 8000, currentValue: 8320 },
  { category: "Post Office", group: "govt", investedAmount: 7000, currentValue: 7000 },
  { category: "PPF", group: "govt", investedAmount: 12000, currentValue: 13260 },
  { category: "T-Bill", group: "govt", investedAmount: 6000, currentValue: 6180 },
  { category: "Real Estate", group: "property", investedAmount: 260000, currentValue: 315000, stale: true },
];

const members: MemberWealth[] = [
  {
    userId: "1",
    name: "Muthu A",
    initials: "M",
    role: "Owner",
    liquidBalance: 19400,
    investmentCurrentValue: 344015,
    outstandingLoans: 84000,
    netWorth: 279415,
    allocation: [
      { category: "Real Estate", currentValue: 315000 },
      { category: "Mutual Funds", currentValue: 29610 },
      { category: "Gold", currentValue: 12365 },
      { category: "PPF", currentValue: 8860 },
      { category: "Fixed Deposit", currentValue: 6180 },
    ],
  },
  {
    userId: "2",
    name: "Swathi",
    initials: "S",
    role: "Member",
    liquidBalance: 9400,
    investmentCurrentValue: 89840,
    outstandingLoans: 12000,
    netWorth: 87240,
    allocation: [
      { category: "SIP", currentValue: 20940 },
      { category: "Bonds", currentValue: 8320 },
      { category: "Post Office", currentValue: 7000 },
      { category: "Gold", currentValue: 5000 },
      { category: "Recurring Deposit", currentValue: 5142 },
    ],
  },
];

const investedAmount = allocation
  .filter((a) => a.group !== "liquid")
  .reduce((s, a) => s + a.investedAmount, 0);
const investmentCurrentValue = allocation
  .filter((a) => a.group !== "liquid")
  .reduce((s, a) => s + a.currentValue, 0);
const liquidBalance = 28800;
const outstandingLoans = 96000;
const netWorth = liquidBalance + investmentCurrentValue - outstandingLoans;

export const familyWealth: FamilyWealth = {
  asOf: "2026-08-23",
  currency: "INR",
  family: {
    name: "KV Family",
    memberCount: 2,
    totals: {
      liquidBalance,
      investedAmount,
      investmentCurrentValue,
      unrealisedGain: investmentCurrentValue - investedAmount,
      outstandingLoans,
      netWorth,
    },
    changeVsLastMonth: { amount: 21480, percent: 5.8 },
    allocation,
    trend: [
      { month: "Sep", netWorth: 268000, liquid: 14000, investments: 340000 },
      { month: "Oct", netWorth: 274500, liquid: 15200, investments: 346000 },
      { month: "Nov", netWorth: 281900, liquid: 17800, investments: 351000 },
      { month: "Dec", netWorth: 292400, liquid: 21000, investments: 358000 },
      { month: "Jan", netWorth: 301100, liquid: 19600, investments: 366000 },
      { month: "Feb", netWorth: 312800, liquid: 22400, investments: 374000 },
      { month: "Mar", netWorth: 324600, liquid: 24100, investments: 381000 },
      { month: "Apr", netWorth: 336900, liquid: 25600, investments: 389000 },
      { month: "May", netWorth: 349200, liquid: 26900, investments: 397000 },
      { month: "Jun", netWorth: 361400, liquid: 27600, investments: 404000 },
      { month: "Jul", netWorth: 373175, liquid: 28100, investments: 411000 },
      { month: "Aug", netWorth: 394655, liquid: 28800, investments: 433855 },
    ],
  },
  members,
};

export function formatINR(value: number | null | undefined, compact = false) {
  const parsedValue = value == null ? 0 : Number(value);
  const numericValue = !Number.isFinite(parsedValue) || Object.is(parsedValue, -0) || Math.abs(parsedValue) < 0.5
    ? 0
    : parsedValue;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
    notation: compact ? "compact" : "standard",
  }).format(numericValue);
}
