import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from 'react-i18next';
import Modal from "../../components/common/Modal";
import { investmentService } from "../../services/investmentService";
import FundingPreview from "./FundingPreview";
import useAuth from "../../hooks/useAuth";
import type { FundingPreviewData, FundingPreviewEnvelope, FundingPreviewResponse } from "../../types/investment";
import { formatCurrency } from "../../utils/currency";
import { formatDate } from "../../utils/helpers";
import type {
  Investment,
  InvestmentCategory,
  InvestmentFrequency,
  PostOfficeScheme,
} from "../../types/investment";

interface InvestmentFormValues {
  investmentName: string;
  category: InvestmentCategory;
  purity?: string;
  recurringPeriodMonths?: number;
  recurringEntryCount?: number;
  recurringEndDate?: string;
  amountInvested: string; // For FD this will be principal, for RD monthly installment
  currentValue: string;
  platform?: string;
  purchaseDate: string; // start / investment date
  frequency: InvestmentFrequency;
  reminderEnabled: boolean;
  reminderDate?: string;
  isAutoMark?: boolean;
  notes?: string;
  // FD specific
  fd_principalAmount?: string;
  fd_interestRate?: string;
  fd_tenureValue?: string;
  fd_tenureUnit?: "months" | "years";
  fd_compoundingFrequency?: "monthly" | "quarterly" | "half-yearly" | "yearly";
  fd_bankName?: string;
  fd_accountNumber?: string;
  fd_nomineeName?: string;
  fd_maturityDate?: string;
  fd_autoRenewal?: boolean;
  fd_startDate?: string;
  // RD specific
  rd_monthlyInstallment?: string;
  rd_interestRate?: string;
  rd_tenureValue?: string;
  rd_tenureUnit?: "months" | "years";
  rd_compoundingFrequency?: "monthly" | "quarterly" | "half-yearly" | "yearly";
  rd_bankName?: string;
  rd_accountNumber?: string;
  rd_nomineeName?: string;
  rd_maturityDate?: string;
  rd_autoRenewal?: boolean;
  rd_startDate?: string;
  // Post Office specific
  po_scheme?: PostOfficeScheme;
  po_investmentDate?: string;
  po_openingDate?: string;
  po_amountInvested?: string;
  po_interestRate?: number;
  po_tenureYears?: string;
  po_totalContributed?: string;
  po_maturityMonths?: string;

  // PPF specific
  ppf_investmentDate?: string;
  ppf_initialContribution?: string;

  // Savings Account specific
  savings_bankName?: string;
  savings_accountName?: string;
  savings_initialBalance?: string;
  savings_interestRate?: string;
  savings_investmentDate?: string;
  savings_accountLast4?: string;

  // T-Bill specific
  tbill_investmentDate?: string;
  tbill_tenure?: string; // e.g., "91", "182", "364"
  tbill_faceValue?: string;
  tbill_purchasePrice?: string;
  tbill_yieldRate?: string;
}

interface InvestmentFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<unknown> | void;
  submitting?: boolean;
  initialValues?: Partial<Investment>;
  existingInvestments?: Investment[];
}

const categories: InvestmentCategory[] = [
  "Gold",
  "Mutual Fund",
  "SIP",
  "Stocks",
  "FD",
  "RD",
  "PPF",
  "EPF",
  "Crypto",
  "Real Estate",
  "Emergency Fund",
  "Post Office",
  "Savings Account",
  "T-Bill",
  "Others",
];

const frequencies: InvestmentFrequency[] = [
  "One Time",
  "Monthly",
  "Quarterly",
  "Yearly",
];

export const normalizeInvestmentCategory = (category?: string) => {
  if (!category) return "";

  const normalized = category.toLowerCase().trim();

  if (normalized.includes("mutual")) return "mutual fund";
  if (normalized.includes("gold")) return "gold";
  if (normalized.includes("stock")) return "stocks";
  if (normalized === "fd" || normalized.includes("fixed")) return "fd";
  if (normalized === "ppf") return "ppf";
  if (normalized === "rd") return "rd";
  if (normalized === "epf") return "epf";
  if (normalized.includes("crypto")) return "crypto";
  if (normalized.includes("real estate")) return "real estate";
  if (normalized.includes("emergency")) return "emergency fund";
  if (normalized.includes("post") || normalized.includes("post office"))
    return "post office";
  if (normalized.includes("saving") || normalized.includes("savings")) return "savings account";
  if (normalized.includes("t-bill") || normalized.includes("tbill") || normalized.includes("t bill") || normalized.includes("treasury")) return "t-bill";
  if (normalized.includes("other")) return "others";

  return normalized;
};

const getDefaultFormValues = (
  category: InvestmentCategory = "Gold",
): InvestmentFormValues => ({
  investmentName: "",
  category,
  purity: category === "Gold" ? "24K" : "",
  recurringPeriodMonths: category === "Gold" ? 12 : undefined,
  recurringEntryCount: category === "Gold" ? 12 : undefined,
  recurringEndDate: category === "Gold"
    ? new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().slice(0, 10)
    : undefined,
  amountInvested: "",
  currentValue: "",
  platform: "",
  purchaseDate: new Date().toISOString().slice(0, 10),
  frequency: "One Time",
  reminderEnabled: true,
  reminderDate: "",
  isAutoMark: true,
  notes: "",
  // FD defaults
  fd_principalAmount: "",
  fd_interestRate: "",
  fd_tenureValue: "",
  fd_tenureUnit: "months",
  fd_compoundingFrequency: "quarterly",
  fd_bankName: "",
  fd_accountNumber: "",
  fd_nomineeName: "",
  fd_maturityDate: "",
  fd_autoRenewal: false,
  fd_startDate: new Date().toISOString().slice(0, 10),
  // RD defaults
  rd_monthlyInstallment: "",
  rd_interestRate: "",
  rd_tenureValue: "",
  rd_tenureUnit: "months",
  rd_compoundingFrequency: "quarterly",
  rd_bankName: "",
  rd_accountNumber: "",
  rd_nomineeName: "",
  rd_maturityDate: "",
  rd_autoRenewal: false,
  rd_startDate: new Date().toISOString().slice(0, 10),
});

const buildFormValuesFromInvestment = (
  investment: Partial<Investment>,
  category: InvestmentCategory,
): InvestmentFormValues => ({
  investmentName: investment.investmentName || "",
  category: (investment.category as InvestmentCategory) || category,
  purity: (investment as any).purity || (category === "Gold" ? "24K" : ""),
  recurringPeriodMonths: (investment as any).recurringPeriodMonths ?? (category === "Gold" ? 12 : undefined),
  recurringEntryCount: (investment as any).recurringEntryCount ?? (category === "Gold" ? 12 : undefined),
  recurringEndDate: (investment as any).recurringEndDate
    ? String((investment as any).recurringEndDate).slice(0, 10)
    : category === "Gold"
      ? new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().slice(0, 10)
      : undefined,
  amountInvested: investment.amountInvested
    ? String(investment.amountInvested)
    : (investment as any)?.postOffice?.amountInvested
      ? String((investment as any).postOffice.amountInvested)
      : "",
  currentValue: investment.currentValue ? String(investment.currentValue) : "",
  platform: investment.platform || "",
  purchaseDate: investment.purchaseDate
    ? investment.purchaseDate.slice(0, 10)
    : new Date().toISOString().slice(0, 10),
  frequency: investment.frequency || "One Time",
  reminderEnabled: investment.reminderEnabled ?? true,
  reminderDate: investment.reminderDate
    ? String(
        /^\d{1,2}$/.test(investment.reminderDate)
          ? Number(investment.reminderDate)
          : new Date(investment.reminderDate).getUTCDate()
      ).padStart(2, "0")
    : "",
  isAutoMark: investment.isAutoMark ?? true,
  notes: investment.notes || "",
  // FD values if present on investment object
  fd_principalAmount: (investment as any)?.fd?.principalAmount
    ? String((investment as any).fd.principalAmount)
    : "",
  fd_interestRate: (investment as any)?.fd?.interestRate
    ? String((investment as any).fd.interestRate)
    : "",
  fd_tenureValue: (investment as any)?.fd?.tenureValue
    ? String((investment as any).fd.tenureValue)
    : "",
  fd_tenureUnit: (investment as any)?.fd?.tenureUnit || "months",
  fd_compoundingFrequency:
    (investment as any)?.fd?.compoundingFrequency || "quarterly",
  fd_bankName: (investment as any)?.fd?.bankName || "",
  fd_accountNumber: (investment as any)?.fd?.accountNumber || "",
  fd_nomineeName: (investment as any)?.fd?.nomineeName || "",
  fd_maturityDate: (investment as any)?.fd?.maturityDate
    ? String((investment as any).fd.maturityDate).slice(0, 10)
    : "",
  fd_autoRenewal: (investment as any)?.fd?.autoRenewal ?? false,
  fd_startDate: (investment as any)?.fd?.startDate
    ? String((investment as any).fd.startDate).slice(0, 10)
    : investment.purchaseDate
      ? investment.purchaseDate.slice
        ? investment.purchaseDate.slice(0, 10)
        : String(investment.purchaseDate)
      : new Date().toISOString().slice(0, 10),
  // RD values
  rd_monthlyInstallment: (investment as any)?.rd?.monthlyInstallment
    ? String((investment as any).rd.monthlyInstallment)
    : "",
  rd_interestRate: (investment as any)?.rd?.interestRate
    ? String((investment as any).rd.interestRate)
    : "",
  rd_tenureValue: (investment as any)?.rd?.tenureValue
    ? String((investment as any).rd.tenureValue)
    : "",
  rd_tenureUnit: (investment as any)?.rd?.tenureUnit || "months",
  rd_compoundingFrequency:
    (investment as any)?.rd?.compoundingFrequency || "quarterly",
  rd_bankName: (investment as any)?.rd?.bankName || "",
  rd_accountNumber: (investment as any)?.rd?.accountNumber || "",
  rd_nomineeName: (investment as any)?.rd?.nomineeName || "",
  rd_maturityDate: (investment as any)?.rd?.maturityDate
    ? String((investment as any).rd.maturityDate).slice(0, 10)
    : "",
  rd_autoRenewal: (investment as any)?.rd?.autoRenewal ?? false,
  rd_startDate: (investment as any)?.rd?.startDate
    ? String((investment as any).rd.startDate).slice(0, 10)
    : investment.purchaseDate
      ? investment.purchaseDate.slice
        ? investment.purchaseDate.slice(0, 10)
        : String(investment.purchaseDate)
      : new Date().toISOString().slice(0, 10),
  // Post Office mapping
  po_scheme: (investment as any)?.postOffice?.scheme || undefined,
  po_investmentDate: (investment as any)?.postOffice?.investmentDate
    ? String((investment as any).postOffice.investmentDate).slice(0, 10)
    : investment.purchaseDate
      ? investment.purchaseDate.slice
        ? investment.purchaseDate.slice(0, 10)
        : String(investment.purchaseDate)
      : new Date().toISOString().slice(0, 10),
  po_openingDate: (investment as any)?.postOffice?.openingDate
    ? String((investment as any).postOffice.openingDate).slice(0, 10)
    : undefined,
  po_amountInvested: (investment as any)?.postOffice?.amountInvested
    ? String((investment as any).postOffice.amountInvested)
    : "",
  po_interestRate:
    (investment as any)?.postOffice?.interestRate != null
      ? Number((investment as any).postOffice.interestRate)
      : undefined,
  po_tenureYears: (investment as any)?.postOffice?.tenure
    ? String((investment as any).postOffice.tenure)
    : "",
  po_totalContributed: (investment as any)?.postOffice?.totalContributed
    ? String((investment as any).postOffice.totalContributed)
    : "",

  // PPF mapping
  ppf_investmentDate: (investment as any)?.ppf?.investmentDate
    ? String((investment as any).ppf.investmentDate).slice(0, 10)
    : investment.purchaseDate
      ? investment.purchaseDate.slice
        ? investment.purchaseDate.slice(0, 10)
        : String(investment.purchaseDate)
      : new Date().toISOString().slice(0, 10),
  ppf_initialContribution: (investment as any)?.ppf?.initialContribution
    ? String((investment as any).ppf.initialContribution)
    : "",

  // Savings Account mapping
  savings_bankName: (investment as any)?.savingsAccount?.bankName || "",
  savings_accountName: (investment as any)?.savingsAccount?.accountName || "",
  savings_accountLast4: (investment as any)?.savingsAccount?.accountLast4 || "",
  savings_initialBalance: (investment as any)?.savingsAccount?.initialBalance
    ? String((investment as any).savingsAccount.initialBalance)
    : "",
  savings_interestRate: (investment as any)?.savingsAccount?.interestRate
    ? String((investment as any).savingsAccount.interestRate)
    : "",
  savings_investmentDate: (investment as any)?.savingsAccount?.lastUpdated
    ? String((investment as any).savingsAccount.lastUpdated).slice(0, 10)
    : investment.purchaseDate
      ? investment.purchaseDate.slice
        ? investment.purchaseDate.slice(0, 10)
        : String(investment.purchaseDate)
      : new Date().toISOString().slice(0, 10),

  // T-Bill mapping
  tbill_investmentDate: (investment as any)?.tbill?.investmentDate
    ? String((investment as any).tbill.investmentDate).slice(0, 10)
    : investment.purchaseDate
      ? investment.purchaseDate.slice
        ? investment.purchaseDate.slice(0, 10)
        : String(investment.purchaseDate)
      : new Date().toISOString().slice(0, 10),
  tbill_tenure: (investment as any)?.tbill?.tenureDays
    ? String((investment as any).tbill.tenureDays)
    : "",
  tbill_faceValue: (investment as any)?.tbill?.faceValue
    ? String((investment as any).tbill.faceValue)
    : "",
  tbill_purchasePrice: (investment as any)?.tbill?.purchasePrice
    ? String((investment as any).tbill.purchasePrice)
    : "",
  tbill_yieldRate: (investment as any)?.tbill?.yieldRate
    ? String((investment as any).tbill.yieldRate)
    : "",
});

export default function InvestmentForm({
  open,
  onClose,
  onSubmit,
  submitting = false,
  initialValues,
  existingInvestments,
}: InvestmentFormProps) {
  const { t } = useTranslation();
  const auth = useAuth();
  console.log("auth",auth);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<InvestmentFormValues>({
    defaultValues: getDefaultFormValues(),
  });

  const reminderEnabled = watch("reminderEnabled");
  const selectedCategory = watch("category");
  const frequencyValue = watch("frequency");
  const allWatchedValues = watch();

  useEffect(() => {
    if (!reminderEnabled) {
      setValue("reminderDate", "")
    }
  }, [reminderEnabled, setValue])
  const [shouldIgnoreExistingMatch, setShouldIgnoreExistingMatch] =
    useState(false);

  // Post Office rates and state
  const [poRates, setPoRates] = useState<Record<string, any> | null>(null);
  const [poRatesLoading, setPoRatesLoading] = useState(false);
  const [poRatesError, setPoRatesError] = useState<string | null>(null);
  const [fundingPreview, setFundingPreview] = useState<FundingPreviewData | null>(null);
  const [fundingPreviewLoading, setFundingPreviewLoading] = useState(false);
  const [fundingError, setFundingError] = useState<string | null>(null);
  const [fundingKey, setFundingKey] = useState("");
  const [submittedFormFingerprint, setSubmittedFormFingerprint] = useState("");

  useEffect(() => {
    if (!submittedFormFingerprint) return
    const currentFingerprint = JSON.stringify(allWatchedValues)
    if (currentFingerprint !== submittedFormFingerprint) {
      setFundingPreview(null)
      setSubmittedFormFingerprint("")
      setFundingError(null)
    }
  }, [allWatchedValues, submittedFormFingerprint])

  useEffect(() => {
    let active = true;

    const fetchRates = async () => {
      setPoRatesLoading(true);
      setPoRatesError(null);
      try {
        const res = await investmentService.getPostOfficeRates();
        if (!active) return;
        const map: Record<string, any> = {};
        if (Array.isArray(res)) {
          res.forEach((r: any) => {
            const key = (r.code || r.scheme || "").toString().toUpperCase();
            if (key) map[key] = r;
          });
        } else if (res && typeof res === "object") {
          // if server returns { rates: [...] } or a mapping, try to handle both
          if (Array.isArray((res as any).rates)) {
            (res as any).rates.forEach((r: any) => {
              const key = (r.code || r.scheme || "").toString().toUpperCase();
              if (key) map[key] = r;
            });
          } else {
            Object.entries(res).forEach(([k, v]) => {
              if (!k) return;
              map[k.toString().toUpperCase()] = v;
            });
          }
        }
        setPoRates(map);
        // debug
        // console.debug('PostOffice rates fetched', map);
      } catch (err) {
        if (!active) return;
        setPoRatesError(
          "Unable to load current Post Office rates. Please try again.",
        );
        setPoRates(null);
      } finally {
        if (!active) return;
        setPoRatesLoading(false);
      }
    };

    // Fetch once on mount and also refetch whenever user opens Post Office category
    fetchRates();

    return () => {
      active = false;
    };
  }, [selectedCategory]);

  const resetForm = () => {
    setFundingPreview(null)
    setFundingError(null)
    setFundingKey("")
    setSubmittedFormFingerprint("")
    setShouldIgnoreExistingMatch(true);
    reset(getDefaultFormValues("Gold"));
    window.setTimeout(() => setShouldIgnoreExistingMatch(false), 0);
  };

  const handleModalClose = () => {
    // Prevent closing while submission or preview is in progress
    if (isSubmitting || fundingPreviewLoading || submitting) return;
    setShouldIgnoreExistingMatch(true);
    reset(getDefaultFormValues("Gold"));
    window.setTimeout(() => setShouldIgnoreExistingMatch(false), 0);
    onClose();
  };

  const getMatchingInvestment = (categoryValue?: string) => {
    if (!categoryValue || !existingInvestments?.length) {
      return null;
    }

    return existingInvestments.find(
      (investment) =>
        normalizeInvestmentCategory(investment.category) ===
        normalizeInvestmentCategory(categoryValue),
    );
  };

  const applyExistingInvestment = (categoryValue?: string) => {
    const matchingInvestment = getMatchingInvestment(categoryValue);

    if (!matchingInvestment) {
      reset(
        getDefaultFormValues((categoryValue as InvestmentCategory) || "Gold"),
      );
      return;
    }

    reset(
      buildFormValuesFromInvestment(
        matchingInvestment,
        (categoryValue as InvestmentCategory) || "Gold",
      ),
    );
  };

  useEffect(() => {
    if (shouldIgnoreExistingMatch) {
      return;
    }

    if (initialValues) {
      reset(
        buildFormValuesFromInvestment(
          initialValues,
          (initialValues.category as InvestmentCategory) || "Gold",
        ),
      );
      return;
    }

    if (!selectedCategory) {
      reset(getDefaultFormValues("Gold"));
      return;
    }

    reset(getDefaultFormValues(selectedCategory as InvestmentCategory));
  }, [
    initialValues,
    selectedCategory,
    existingInvestments,
    reset,
    shouldIgnoreExistingMatch,
  ]);

  const buildPostOfficeBackendPayload = (data: InvestmentFormValues) => {
    const scheme = data.po_scheme;
    const selectedDate = data.po_investmentDate || data.po_openingDate || data.purchaseDate;
    const payload: any = {
      ...data,
      category: "postOffice",
      scheme,
      frequency: "OneTime",
      status: "ACTIVE",
      currency: "INR",
      amountInvested: Number(data.amountInvested || 0),
      investmentDate: selectedDate,
      purchaseDate: selectedDate,
      notes: data.notes || "Post Office investment",
      currentValue: undefined,
      platform: undefined,
      purity: undefined,
      reminderEnabled: false,
      reminderDate: undefined,
      isAutoMark: undefined,
      isGrouped: undefined,
    };

    if (scheme === "TD" && data.po_tenureYears) {
      payload.tenureYears = Number(data.po_tenureYears);
    }

    if (scheme === "KVP") {
      const maturityMonths = Number(data.po_maturityMonths || 0);
      if (maturityMonths > 0) payload.maturityMonths = maturityMonths;
    }

    if (scheme === "PPF" || scheme === "SSA") {
      const openingDate = data.po_openingDate || selectedDate;
      const contributionAmount = Number(data.po_totalContributed || data.amountInvested || 0);
      if (openingDate && contributionAmount > 0) {
        payload.accountOpeningDate = openingDate;
        payload.contributions = [{ date: openingDate, amount: contributionAmount }];
      }
    }

    if (data.po_openingDate) {
      payload.accountOpeningDate = data.po_openingDate;
    }

    if (data.po_investmentDate) {
      payload.investmentDate = data.po_investmentDate;
    }

    delete payload.category;
    delete payload.purity;
    delete payload.platform;
    delete payload.reminderEnabled;
    delete payload.reminderDate;
    delete payload.isAutoMark;
    delete payload.isGrouped;
    delete payload.currentValue;

    return {
      investmentName: data.investmentName,
      category: "postOffice",
      scheme,
      amountInvested: Number(data.amountInvested || 0),
      investmentDate: selectedDate,
      purchaseDate: selectedDate,
      interestRate:
        data.po_interestRate != null ? Number(data.po_interestRate) : undefined,
      frequency: "OneTime",
      status: "ACTIVE",
      currency: "INR",
      notes: data.notes || "Post Office investment",
      ...(scheme === "TD" && data.po_tenureYears ? { tenureYears: Number(data.po_tenureYears) } : {}),
      ...(scheme === "KVP" ? (() => {
        const maturityMonths = Number(data.po_maturityMonths || 0);
        return maturityMonths > 0 ? { maturityMonths } : {};
      })() : {}),
      ...(data.po_openingDate ? { accountOpeningDate: data.po_openingDate } : {}),
      ...(scheme === "PPF" || scheme === "SSA"
        ? (() => {
            const openingDate = data.po_openingDate || selectedDate;
            const contributionAmount = Number(data.po_totalContributed || data.amountInvested || 0);
            return openingDate && contributionAmount > 0
              ? { accountOpeningDate: openingDate, contributions: [{ date: openingDate, amount: contributionAmount }] }
              : {};
          })()
        : {}),
    };
  };

  const getFormFingerprint = (data: InvestmentFormValues) => JSON.stringify(data)

  const handleFormSubmit = async (data: InvestmentFormValues) => {
    if (fundingPreviewLoading || submitting) return

    const fingerprint = getFormFingerprint(data)
    if (fundingPreview && submittedFormFingerprint === fingerprint) {
      if (fundingPreview.requiresHistoricalConfirmation) {
        await handleConfirmHistorical()
      } else {
        setFundingError("Please cancel and change the form values if you need a new preview.")
      }
      return
    }

    const normalizedData = normalizeInvestmentCategory(data.category) === "post office"
      ? buildPostOfficeBackendPayload(data)
      : data;

    setFundingError(null)

    try {
      setFundingPreviewLoading(true)
      const response = await investmentService.previewFunding({
        amountInvested: Number((normalizedData as any).amountInvested || 0),
        idempotencyKey: fundingKey || undefined,
      })

      if (!response || (response as any).enabled === false || (response as any).status === "DISABLED") {
        setFundingPreview(null)
        await onSubmit(normalizedData)
        resetForm()
        return
      }

      const previewDataResponse = (response as FundingPreviewResponse).data as FundingPreviewData | null
      const previewData = previewDataResponse
        ? {
            ...previewDataResponse,
            recurringPeriodMonths: previewDataResponse.recurringPeriodMonths,
            recurringEntryCount: previewDataResponse.recurringEntryCount,
            recurringMonthsPaid: previewDataResponse.recurringMonthsPaid,
            paidMonths: previewDataResponse.paidMonths,
            remainingMonths: previewDataResponse.remainingMonths,
          }
        : null
      if (!previewData) {
        throw new Error(response.message || "Funding preview is unavailable")
      }

      if ((response as FundingPreviewResponse).code === "HISTORICAL_CONFIRMATION_REQUIRED") {
        setFundingPreview(previewData)
        setSubmittedFormFingerprint(fingerprint)
        if (!fundingKey) {
          setFundingKey(typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `investment-${Date.now()}-${Math.random().toString(36).slice(2)}`)
        }
        setFundingError(null)
        return
      }

      setFundingPreview(previewData)
      setSubmittedFormFingerprint(fingerprint)
      if (!fundingKey) {
        setFundingKey(typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `investment-${Date.now()}-${Math.random().toString(36).slice(2)}`)
      }

      if (previewData.requiresHistoricalConfirmation) {
        return
      }

      const fundingPreviewEnvelope: FundingPreviewEnvelope = {
        snapshotFingerprint: previewData.previewFingerprint,
        snapshotVersion: previewData.snapshotVersion,
        expiresAt: previewData.expiresAt,
      }

      await onSubmit({
        ...normalizedData,
        fundingPreview: fundingPreviewEnvelope,
        confirmHistoricalFunds: false,
        idempotencyKey: fundingKey || undefined,
      })
      resetForm()
    } catch (error) {
      const apiError = error as Error & { status?: number; code?: string }
      const code = apiError.code
      const message = apiError.message || "Unable to preview investment funding."

      if (code === "INSUFFICIENT_FUNDS" || code === "INSUFFICIENT_ELIGIBLE_FUNDS") {
        setFundingError(`Insufficient funds: ${message}`)
      } else if (code === "HISTORICAL_CONFIRMATION_REQUIRED") {
        setFundingError(message)
      } else if (code === "NOT_FAMILY_MEMBER") {
        setFundingError("Permission denied: you do not have access to investment funding.")
      } else if (code === "PREVIEW_EXPIRED") {
        setFundingError("Funding preview expired. Preview the investment again.")
      } else if (code === "PREVIEW_STALE" || code === "FUNDING_PREVIEW_REJECTED") {
        setFundingError(message)
      } else {
        setFundingError(message)
      }
    } finally {
      setFundingPreviewLoading(false)
    }
  };

  const handleConfirmHistorical = async () => {
    if (!fundingPreview || isSubmitting || submitting) return
    if (auth?.user?.role !== "owner" && auth?.user?.role !== "editor") {
      setFundingError("Permission denied: only owners and editors can confirm historical funding.")
      return
    }

    const data = watch()
    const normalizedData = normalizeInvestmentCategory(data.category) === "post office"
      ? buildPostOfficeBackendPayload(data)
      : data

    try {
      const fundingPreviewEnvelope: FundingPreviewEnvelope = {
        snapshotFingerprint: fundingPreview.previewFingerprint,
        snapshotVersion: fundingPreview.snapshotVersion,
        expiresAt: fundingPreview.expiresAt,
      }

      await onSubmit({
        ...normalizedData,
        fundingPreview: fundingPreviewEnvelope,
        confirmHistoricalFunds: true,
        idempotencyKey: fundingKey || undefined,
      })
      resetForm()
    } catch (error) {
      const apiError = error as Error & { status?: number; code?: string }
      setFundingError(apiError.message || "Unable to create the funded investment.")
    }
  }

  const handleCancelHistorical = () => {
    setFundingPreview(null)
    setSubmittedFormFingerprint("")
    setFundingError(null)
  }

  if (!open) return null;

  return (
    <Modal
      title={initialValues ? "Edit Investment" : "Add Investment"}
      onClose={handleModalClose}
      modalStyle={{ width: "500px", maxHeight: "85vh" }}
      contentStyle={{ maxHeight: "calc(85vh - 110px)", overflowY: "auto" }}
    >
      <form className="form-grid" onSubmit={handleSubmit(handleFormSubmit)}>
        <div className="form-group">
          <label style={{ color: "var(--ink)" }}>Investment Name *</label>
          <input
            style={{ color: "var(--ink)" }}
            type="text"
            {...register("investmentName", {
              required: "Investment name is required",
            })}
          />
          {errors.investmentName && (
            <span className="error">{errors.investmentName.message}</span>
          )}
        </div>

        <div className="form-group">
          <label style={{ color: "var(--ink)" }}>Category *</label>
          <select
            style={{ color: "var(--ink)" }}
            {...register("category", { required: "Category is required" })}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && (
            <span className="error">{errors.category.message}</span>
          )}
        </div>

        {/* Post Office scheme next to category */}
        {selectedCategory === "Post Office" && (
          <div className="form-group">
            <label style={{ color: "var(--ink)" }}>Post Office Scheme *</label>
            <select
              style={{ color: "var(--ink)" }}
              {...register("po_scheme", { required: "Scheme is required" })}
              disabled={isSubmitting}
            >
              <option value="">Select scheme</option>
              <option value={"TD"}>Time Deposit</option>
              <option value={"NSC"}>National Savings Certificate</option>
              <option value={"KVP"}>Kisan Vikas Patra</option>
              <option value={"MIS"}>Monthly Income Scheme</option>
              <option value={"PPF"}>Public Provident Fund</option>
              <option value={"SCSS"}>Senior Citizens Savings Scheme</option>
              <option value={"SSA"}>Sukanya Samriddhi Account</option>
            </select>
            {errors.po_scheme && (
              <span className="error">
                {(errors as any).po_scheme?.message}
              </span>
            )}
          </div>
        )}

        {selectedCategory === "Gold" && (
          <>
            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>Gold Purity</label>
              <select style={{ color: "var(--ink)" }} {...register("purity")}>
                {["24K", "22K", "21K", "20K", "18K", "16K", "14K", "10K"].map(
                  (p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ),
                )}
              </select>
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>Recurring Period (months)</label>
              <input
                style={{ color: "var(--ink)" }}
                type="number"
                min="1"
                step="1"
                {...register("recurringPeriodMonths", {
                  required: "Recurring period is required",
                  valueAsNumber: true,
                  min: { value: 1, message: "Enter at least 1 month" },
                })}
                disabled={isSubmitting}
              />
              {errors.recurringPeriodMonths && (
                <span className="error">{errors.recurringPeriodMonths.message}</span>
              )}
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>Recurring Entry Count</label>
              <input
                style={{ color: "var(--ink)" }}
                type="number"
                min="1"
                step="1"
                {...register("recurringEntryCount", {
                  required: "Recurring entry count is required",
                  valueAsNumber: true,
                  min: { value: 1, message: "Enter at least 1 entry" },
                })}
                disabled={isSubmitting}
              />
              {errors.recurringEntryCount && (
                <span className="error">{errors.recurringEntryCount.message}</span>
              )}
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>Recurring End Date</label>
              <input
                style={{ color: "var(--ink)" }}
                type="date"
                {...register("recurringEndDate", {
                  required: "Recurring end date is required",
                })}
                disabled={isSubmitting}
              />
              {errors.recurringEndDate && (
                <span className="error">{errors.recurringEndDate.message}</span>
              )}
            </div>
          </>
        )}

        <div className="form-group">
          <label style={{ color: "var(--ink)" }}>
            {selectedCategory === "FD"
              ? "Principal Amount *"
              : selectedCategory === "RD"
                ? "Amount Invested *"
                : "Amount Invested *"}
          </label>
          <input
            style={{ color: "var(--ink)" }}
            type="number"
            min="0"
            step="0.01"
            {...register("amountInvested", {
              required: "Amount is required",
              valueAsNumber: true,
              min: { value: 0.01, message: "Enter a valid amount" },
            })}
          />
          {errors.amountInvested && (
            <span className="error">{errors.amountInvested.message}</span>
          )}
        </div>

        <div className="form-group">
          <label style={{ color: "var(--ink)" }}>Current Value *</label>
          <input
            style={{ color: "var(--ink)" }}
            type="number"
            min="0"
            step="0.01"
            // {...register("currentValue", {
            //   required: "Current value is required",
            //   valueAsNumber: true,
            //   min: { value: 0, message: "Enter a valid value" },
            // })}
          />
          {errors.currentValue && (
            <span className="error">{errors.currentValue.message}</span>
          )}
        </div>

        <div className="form-group">
          <label style={{ color: "var(--ink)" }}>Platform</label>
          <input
            style={{ color: "var(--ink)" }}
            type="text"
            {...register("platform")}
            disabled={isSubmitting}
          />
        </div>

        <div className="form-group">
          <label style={{ color: "var(--ink)" }}>Purchase Date *</label>
          <input
            style={{ color: "var(--ink)" }}
            type="date"
            {...register("purchaseDate", {
              required: "Purchase date is required",
            })}
            disabled={isSubmitting}
          />
          {errors.purchaseDate && (
            <span className="error">{errors.purchaseDate.message}</span>
          )}
        </div>

        {/* Post Office specific fields */}
        {selectedCategory === "Post Office" && (
          <>
            {/* show rate loading / error */}
            {poRatesLoading && (
              <div className="form-group">
                <p>Loading Post Office rates...</p>
              </div>
            )}
            {poRatesError && (
              <div className="form-group">
                <p style={{ color: "var(--danger)" }}>{poRatesError}</p>
                <button
                  type="button"
                  className="button ghost"
                  onClick={() => {
                    setPoRatesError(null);
                    setPoRatesLoading(true);
                    investmentService
                      .getPostOfficeRates()
                      .then((res) => {
                        const map: Record<string, any> = {};
                        if (Array.isArray(res)) {
                          res.forEach((r: any) => {
                            const key = (r.code || r.scheme || "")
                              .toString()
                              .toUpperCase();
                            if (key) map[key] = r;
                          });
                        } else if (res && typeof res === "object") {
                          if (Array.isArray((res as any).rates)) {
                            (res as any).rates.forEach((r: any) => {
                              const key = (r.code || r.scheme || "")
                                .toString()
                                .toUpperCase();
                              if (key) map[key] = r;
                            });
                          } else {
                            Object.entries(res).forEach(([k, v]) => {
                              if (!k) return;
                              map[k.toString().toUpperCase()] = v;
                            });
                          }
                        }
                        setPoRates(map);
                      })
                      .catch(() => {
                        setPoRates(null);
                        setPoRatesError(
                          "Unable to load current Post Office rates. Please try again.",
                        );
                      })
                      .finally(() => setPoRatesLoading(false));
                  }}
                >
                  Retry loading rates
                </button>
              </div>
            )}

            {/* Scheme specific UI */}
            {(() => {
              const scheme = watch("po_scheme") as PostOfficeScheme | undefined;
              if (!scheme) return null;

              const rateInfo = poRates
                ? poRates[scheme?.toString().toUpperCase()] || poRates[scheme]
                : null;
              const rateRaw =
                rateInfo?.rate ?? rateInfo?.interestRate ?? undefined;
              const parseRate = (r: any) => {
                if (r === undefined || r === null) return undefined;
                if (typeof r === "number") return Number(r);
                if (typeof r === "string") {
                  // strip percent and non-numeric
                  const cleaned = r.replace(/[^0-9.\-]/g, "").trim();
                  const v = Number(cleaned);
                  return Number.isFinite(v) ? v : undefined;
                }
                return undefined;
              };
              const rate = parseRate(rateRaw);
              const displayRate =
                typeof rate === "number" && Number.isFinite(rate)
                  ? `${rate.toFixed(2)}%`
                  : rateRaw !== undefined
                    ? String(rateRaw)
                    : "—";

              // TD (Time Deposit)
              if (scheme === "TD") {
                return (
                  <>
                    <div className="form-group">
                      <label style={{ color: "var(--ink)" }}>
                        Investment Date *
                      </label>
                      <input
                        type="date"
                        style={{ color: "var(--ink)" }}
                        {...register("po_investmentDate", {
                          required: "Investment date is required",
                        })}
                      />
                    </div>

                  

                    <div className="form-group">
                      <label style={{ color: "var(--ink)" }}>Tenure *</label>
                      <select
                        style={{ color: "var(--ink)" }}
                        {...register("po_tenureYears", {
                          required: "Tenure is required",
                        })}
                      >
                        <option value="1">1 Year</option>
                        <option value="2">2 Years</option>
                        <option value="3">3 Years</option>
                        <option value="5">5 Years</option>
                      </select>
                    </div>

                      <div className="form-group">
                      <label style={{ color: "var(--ink)" }}>
                        Interest Rate (% p.a.) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        style={{ color: "var(--ink)" }}
                        {...register("po_interestRate", {
                          required: "Interest rate is required",
                          valueAsNumber: true,
                          min: {
                            value: 0,
                            message: "Interest rate cannot be negative",
                          },
                        })}
                        disabled={isSubmitting}
                      />
                      {errors.po_interestRate && (
                        <span className="error">
                          {errors.po_interestRate.message}
                        </span>
                      )}
                    </div>

                    {/* Preview calculations (client-side preview only) */}
                    {watch("amountInvested") &&
                      watch("po_investmentDate") &&
                      watch("po_tenureYears") &&
                      typeof rate === "number" &&
                      Number.isFinite(rate) &&
                      (() => {
                        const investmentDate = watch("po_investmentDate");
                        const tenureYears = watch("po_tenureYears");
                        if (!investmentDate || !tenureYears) return null;

                        const principal = Number(watch("amountInvested")) || 0;
                        const years = Number(tenureYears) || 0;
                        const rateN = Number(rate) || 0;
                        const start = new Date(investmentDate);
                        const maturity = new Date(start);
                        maturity.setFullYear(maturity.getFullYear() + years);
                        const maturityDateStr = formatDate(
                          maturity.toISOString(),
                        );
                        // simple annual compounding preview
                        const maturityValue =
                          principal * Math.pow(1 + rateN / 100, years);

                        return (
                          <>
                            <div className="form-group">
                              <label style={{ color: "var(--ink)" }}>
                                Maturity Date (Preview)
                              </label>
                              <input
                                type="text"
                                readOnly
                                value={maturityDateStr}
                                style={{ color: "var(--ink)" }}
                              />
                            </div>
                            <div className="form-group">
                              <label style={{ color: "var(--ink)" }}>
                                Estimated Maturity Value (Preview)
                              </label>
                              <input
                                type="text"
                                readOnly
                                value={formatCurrency(
                                  Number(maturityValue || 0),
                                )}
                                style={{ color: "var(--ink)" }}
                              />
                            </div>
                          </>
                        );
                      })()}
                  </>
                );
              }

              // NSC
              if (scheme === "NSC") {
                const maturityYears =
                  rateInfo?.maturityPeriodYears ?? rateInfo?.maturityYears ?? 5;
                return (
                  <>
                    {/* <div className="form-group">
                      <label style={{ color: "var(--ink)" }}>
                        Purchase Date *
                      </label>
                      <input
                        type="date"
                        style={{ color: "var(--ink)" }}
                        {...register("po_investmentDate", {
                          required: "Purchase date is required",
                        })}
                      />
                    </div> */}
                     <div className="form-group">
                      <label style={{ color: "var(--ink)" }}>
                        Interest Rate (% p.a.) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        style={{ color: "var(--ink)" }}
                        {...register("po_interestRate", {
                          required: "Interest rate is required",
                          valueAsNumber: true,
                          min: {
                            value: 0,
                            message: "Interest rate cannot be negative",
                          },
                        })}
                        disabled={isSubmitting}
                      />
                      {errors.po_interestRate && (
                        <span className="error">
                          {errors.po_interestRate.message}
                        </span>
                      )}
                    </div>
                    {watch("po_investmentDate") &&
                      watch("amountInvested") &&
                      (() => {
                        const investmentDate = watch("po_investmentDate");
                        if (!investmentDate) return null;

                        const principal = Number(watch("amountInvested")) || 0;
                        const start = new Date(investmentDate);
                        const maturity = new Date(start);
                        maturity.setFullYear(
                          maturity.getFullYear() + Number(maturityYears),
                        );
                        const maturityDateStr = formatDate(
                          maturity.toISOString(),
                        );
                        // preview using simple compounding
                        const rateN = Number(rate) || 0;
                        const maturityValue =
                          principal *
                          Math.pow(1 + rateN / 100, Number(maturityYears));

                        return (
                          <>
                            <div className="form-group">
                              <label style={{ color: "var(--ink)" }}>
                                Maturity Date (Preview)
                              </label>
                              <input
                                type="text"
                                readOnly
                                value={maturityDateStr}
                                style={{ color: "var(--ink)" }}
                              />
                            </div>
                            <div className="form-group">
                              <label style={{ color: "var(--ink)" }}>
                                Estimated Maturity Value (Preview)
                              </label>
                              <input
                                type="text"
                                readOnly
                                value={formatCurrency(
                                  Number(maturityValue || 0),
                                )}
                                style={{ color: "var(--ink)" }}
                              />
                            </div>
                          </>
                        );
                      })()}
                  </>
                );
              }

              // KVP
              if (scheme === "KVP") {
                const maturityYears =
                  rateInfo?.maturityPeriodYears ?? rateInfo?.maturityYears ?? 8;
                return (
                  <>
                    <div className="form-group">
                      <label style={{ color: "var(--ink)" }}>
                        Purchase Date *
                      </label>
                      <input
                        type="date"
                        style={{ color: "var(--ink)" }}
                        {...register("po_investmentDate", {
                          required: "Purchase date is required",
                        })}
                      />
                    </div>
                    <div className="form-group">
                      <label style={{ color: "var(--ink)" }}>
                        Maturity Period (Months)
                      </label>
                      <input
                        type="text"
                        readOnly
                        {...register("po_maturityMonths")}
                        value={
                          (() => {
                            const months =
                              rateInfo?.maturityMonths ??
                              rateInfo?.maturityPeriodMonths ??
                              (rateInfo?.maturityPeriodYears
                                ? Number(rateInfo.maturityPeriodYears) * 12
                                : undefined);
                            return months != null && Number.isFinite(Number(months))
                              ? String(Number(months))
                              : "";
                          })()
                        }
                        style={{ color: "var(--ink)" }}
                      />
                    </div>
                    <div className="form-group">
                      <label style={{ color: "var(--ink)" }}>
                        Interest Rate (% p.a.) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        style={{ color: "var(--ink)" }}
                        {...register("po_interestRate", {
                          required: "Interest rate is required",
                          valueAsNumber: true,
                          min: {
                            value: 0,
                            message: "Interest rate cannot be negative",
                          },
                        })}
                        disabled={isSubmitting}
                      />
                      {errors.po_interestRate && (
                        <span className="error">
                          {errors.po_interestRate.message}
                        </span>
                      )}
                    </div>
                    {watch("po_investmentDate") &&
                      watch("amountInvested") &&
                      (() => {
                        const investmentDate = watch("po_investmentDate");
                        if (!investmentDate) return null;

                        const principal = Number(watch("amountInvested")) || 0;
                        const start = new Date(investmentDate);
                        const maturity = new Date(start);
                        maturity.setFullYear(
                          maturity.getFullYear() + Number(maturityYears),
                        );
                        const maturityDateStr = formatDate(
                          maturity.toISOString(),
                        );
                        const rateN = Number(rate) || 0;
                        const maturityValue =
                          principal *
                          Math.pow(1 + rateN / 100, Number(maturityYears));

                        return (
                          <>
                            <div className="form-group">
                              <label style={{ color: "var(--ink)" }}>
                                Maturity Date (Preview)
                              </label>
                              <input
                                type="text"
                                readOnly
                                value={maturityDateStr}
                                style={{ color: "var(--ink)" }}
                              />
                            </div>
                            <div className="form-group">
                              <label style={{ color: "var(--ink)" }}>
                                Estimated Maturity Value (Preview)
                              </label>
                              <input
                                type="text"
                                readOnly
                                value={formatCurrency(
                                  Number(maturityValue || 0),
                                )}
                                style={{ color: "var(--ink)" }}
                              />
                            </div>
                          </>
                        );
                      })()}
                  </>
                );
              }

              // MIS
              if (scheme === "MIS") {
                return (
                  <>
                    <div className="form-group">
                      <label style={{ color: "var(--ink)" }}>
                        Investment Date *
                      </label>
                      <input
                        type="date"
                        style={{ color: "var(--ink)" }}
                        {...register("po_investmentDate", {
                          required: "Investment date is required",
                        })}
                      />
                    </div>
                     <div className="form-group">
                      <label style={{ color: "var(--ink)" }}>
                        Interest Rate (% p.a.) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        style={{ color: "var(--ink)" }}
                        {...register("po_interestRate", {
                          required: "Interest rate is required",
                          valueAsNumber: true,
                          min: {
                            value: 0,
                            message: "Interest rate cannot be negative",
                          },
                        })}
                        disabled={isSubmitting}
                      />
                      {errors.po_interestRate && (
                        <span className="error">
                          {errors.po_interestRate.message}
                        </span>
                      )}
                    </div>
                    {watch("amountInvested") &&
                      typeof rate === "number" &&
                      Number.isFinite(rate) && (
                        <div className="form-group">
                          <label style={{ color: "var(--ink)" }}>
                            Expected monthly income
                          </label>
                          <input
                            type="text"
                            readOnly
                            value={formatCurrency(
                              (Number(watch("amountInvested")) *
                                (Number(rate) || 0)) /
                                100 /
                                12,
                            )}
                            style={{ color: "var(--ink)" }}
                          />
                        </div>
                      )}
                  </>
                );
              }

              // PPF
              if (scheme === "PPF") {
                return (
                  <>
                    <div className="form-group">
                      <label style={{ color: "var(--ink)" }}>
                        Account Opening Date *
                      </label>
                      <input
                        type="date"
                        style={{ color: "var(--ink)" }}
                        {...register("po_openingDate", {
                          required: "Opening date is required",
                        })}
                      />
                    </div>
                    <div className="form-group">
                      <label style={{ color: "var(--ink)" }}>
                        Initial / Current Contribution
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        style={{ color: "var(--ink)" }}
                        {...register("po_totalContributed")}
                      />
                    </div>
                     <div className="form-group">
                      <label style={{ color: "var(--ink)" }}>
                        Interest Rate (% p.a.) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        style={{ color: "var(--ink)" }}
                        {...register("po_interestRate", {
                          required: "Interest rate is required",
                          valueAsNumber: true,
                          min: {
                            value: 0,
                            message: "Interest rate cannot be negative",
                          },
                        })}
                        disabled={isSubmitting}
                      />
                      {errors.po_interestRate && (
                        <span className="error">
                          {errors.po_interestRate.message}
                        </span>
                      )}
                    </div>
                  </>
                );
              }

              // SCSS
              if (scheme === "SCSS") {
                return (
                  <>
                    <div className="form-group">
                      <label style={{ color: "var(--ink)" }}>
                        Investment Date *
                      </label>
                      <input
                        type="date"
                        style={{ color: "var(--ink)" }}
                        {...register("po_investmentDate", {
                          required: "Investment date is required",
                        })}
                      />
                    </div>
                      <div className="form-group">
                      <label style={{ color: "var(--ink)" }}>
                        Interest Rate (% p.a.) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        style={{ color: "var(--ink)" }}
                        {...register("po_interestRate", {
                          required: "Interest rate is required",
                          valueAsNumber: true,
                          min: {
                            value: 0,
                            message: "Interest rate cannot be negative",
                          },
                        })}
                        disabled={isSubmitting}
                      />
                      {errors.po_interestRate && (
                        <span className="error">
                          {errors.po_interestRate.message}
                        </span>
                      )}
                    </div>
                    {watch("amountInvested") &&
                      typeof rate === "number" &&
                      Number.isFinite(rate) && (
                        <div className="form-group">
                          <label style={{ color: "var(--ink)" }}>
                            Expected quarterly income
                          </label>
                          <input
                            type="text"
                            readOnly
                            value={formatCurrency(
                              (Number(watch("amountInvested")) *
                                (Number(rate) || 0)) /
                                100 /
                                4,
                            )}
                            style={{ color: "var(--ink)" }}
                          />
                        </div>
                      )}
                  </>
                );
              }

              // SSA
              if (scheme === "SSA") {
                return (
                  <>
                    <div className="form-group">
                      <label style={{ color: "var(--ink)" }}>
                        Account Opening Date *
                      </label>
                      <input
                        type="date"
                        style={{ color: "var(--ink)" }}
                        {...register("po_openingDate", {
                          required: "Opening date is required",
                        })}
                      />
                    </div>
                    <div className="form-group">
                      <label style={{ color: "var(--ink)" }}>
                        Contribution amount
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        style={{ color: "var(--ink)" }}
                        {...register("po_totalContributed")}
                      />
                    </div>
                     <div className="form-group">
                      <label style={{ color: "var(--ink)" }}>
                        Interest Rate (% p.a.) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        style={{ color: "var(--ink)" }}
                        {...register("po_interestRate", {
                          required: "Interest rate is required",
                          valueAsNumber: true,
                          min: {
                            value: 0,
                            message: "Interest rate cannot be negative",
                          },
                        })}
                        disabled={isSubmitting}
                      />
                      {errors.po_interestRate && (
                        <span className="error">
                          {errors.po_interestRate.message}
                        </span>
                      )}
                    </div>
                  </>
                );
              }

              return null;
            })()}
          </>
        )}

        {/* FD specific fields */}
        {selectedCategory === "FD" && (
          <>
            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>
                Interest Rate (% p.a.) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                style={{ color: "var(--ink)" }}
                {...register("fd_interestRate", {
                  required: "Interest rate is required",
                  valueAsNumber: true,
                  min: {
                    value: 0,
                    message: "Interest rate cannot be negative",
                  },
                })}
                disabled={isSubmitting}
              />
              {errors.fd_interestRate && (
                <span className="error">{errors.fd_interestRate.message}</span>
              )}
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>Tenure *</label>
              <input
                type="number"
                step="1"
                min="1"
                style={{ color: "var(--ink)" }}
                {...register("fd_tenureValue", {
                  required: "Tenure is required",
                  valueAsNumber: true,
                  min: { value: 1, message: "Tenure must be greater than 0" },
                })}
                disabled={isSubmitting}
              />
              {errors.fd_tenureValue && (
                <span className="error">{errors.fd_tenureValue.message}</span>
              )}
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>Tenure Unit *</label>
              <select
                style={{ color: "var(--ink)" }}
                {...register("fd_tenureUnit", {
                  required: "Tenure unit is required",
                })}
                disabled={isSubmitting}
              >
                <option value="months">Months</option>
                <option value="years">Years</option>
              </select>
              {errors.fd_tenureUnit && (
                <span className="error">{errors.fd_tenureUnit.message}</span>
              )}
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>Start Date *</label>
              <input
                style={{ color: "var(--ink)" }}
                type="date"
                {...register("fd_startDate", {
                  required: "Start date is required",
                })}
                disabled={isSubmitting}
              />
              {errors.fd_startDate && (
                <span className="error">{errors.fd_startDate.message}</span>
              )}
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>
                Compounding Frequency *
              </label>
              <select
                style={{ color: "var(--ink)" }}
                {...register("fd_compoundingFrequency", {
                  required: "Compounding frequency is required",
                })}
                disabled={isSubmitting}
              >
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="half-yearly">Half-yearly</option>
                <option value="yearly">Yearly</option>
              </select>
              {errors.fd_compoundingFrequency && (
                <span className="error">
                  {errors.fd_compoundingFrequency.message}
                </span>
              )}
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>
                Bank / Financial Institution
              </label>
              <input
                type="text"
                style={{ color: "var(--ink)" }}
                {...register("fd_bankName")}
                disabled={isSubmitting}
              />
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>
                Account / Reference Number
              </label>
              <input
                type="text"
                style={{ color: "var(--ink)" }}
                {...register("fd_accountNumber")}
                disabled={isSubmitting}
              />
            </div>

            <div className="form-group checkbox-group">
              <label className="checkbox-row">
                <div style={{ display: "flex" }}>
                  <div>
                    <span style={{ color: "var(--ink)" }}>Auto Renewal</span>
                  </div>
                  <div style={{ marginTop: "-5px", marginLeft: "10px" }}>
                    <input
                      type="checkbox"
                      {...register("fd_autoRenewal")}
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              </label>
            </div>
          </>
        )}

        {/* RD specific fields */}
        {selectedCategory === "RD" && (
          <>
            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>
                Monthly Installment *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                style={{ color: "var(--ink)" }}
                {...register("rd_monthlyInstallment", {
                  required: "Monthly installment is required",
                  valueAsNumber: true,
                  min: {
                    value: 0.01,
                    message: "Installment must be greater than 0",
                  },
                })}
                disabled={isSubmitting}
              />
              {errors.rd_monthlyInstallment && (
                <span className="error">
                  {errors.rd_monthlyInstallment.message}
                </span>
              )}
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>
                Interest Rate (% p.a.) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                style={{ color: "var(--ink)" }}
                {...register("rd_interestRate", {
                  required: "Interest rate is required",
                  valueAsNumber: true,
                  min: {
                    value: 0,
                    message: "Interest rate cannot be negative",
                  },
                })}
                disabled={isSubmitting}
              />
              {errors.rd_interestRate && (
                <span className="error">{errors.rd_interestRate.message}</span>
              )}
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>
                Number of Installments / Tenure *
              </label>
              <input
                type="number"
                step="1"
                min="1"
                style={{ color: "var(--ink)" }}
                {...register("rd_tenureValue", {
                  required: "Tenure is required",
                  valueAsNumber: true,
                  min: { value: 1, message: "Tenure must be greater than 0" },
                })}
                disabled={isSubmitting}
              />
              {errors.rd_tenureValue && (
                <span className="error">{errors.rd_tenureValue.message}</span>
              )}
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>Tenure Unit *</label>
              <select
                style={{ color: "var(--ink)" }}
                {...register("rd_tenureUnit", {
                  required: "Tenure unit is required",
                })}
                disabled={isSubmitting}
              >
                <option value="months">Months</option>
                <option value="years">Years</option>
              </select>
              {errors.rd_tenureUnit && (
                <span className="error">{errors.rd_tenureUnit.message}</span>
              )}
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>Start Date *</label>
              <input
                style={{ color: "var(--ink)" }}
                type="date"
                {...register("rd_startDate", {
                  required: "Start date is required",
                })}
                disabled={isSubmitting}
              />
              {errors.rd_startDate && (
                <span className="error">{errors.rd_startDate.message}</span>
              )}
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>
                Compounding Frequency *
              </label>
              <select
                style={{ color: "var(--ink)" }}
                {...register("rd_compoundingFrequency", {
                  required: "Compounding frequency is required",
                })}
                disabled={isSubmitting}
              >
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="half-yearly">Half-yearly</option>
                <option value="yearly">Yearly</option>
              </select>
              {errors.rd_compoundingFrequency && (
                <span className="error">
                  {errors.rd_compoundingFrequency.message}
                </span>
              )}
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>
                Bank / Financial Institution
              </label>
              <input
                type="text"
                style={{ color: "var(--ink)" }}
                {...register("rd_bankName")}
                disabled={isSubmitting}
              />
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>
                Account / Reference Number
              </label>
              <input
                type="text"
                style={{ color: "var(--ink)" }}
                {...register("rd_accountNumber")}
                disabled={isSubmitting}
              />
            </div>

            <div className="form-group checkbox-group">
              <label className="checkbox-row">
                <div style={{ display: "flex" }}>
                  <div>
                    <span style={{ color: "var(--ink)" }}>Auto Renewal</span>
                  </div>
                  <div style={{ marginTop: "-5px", marginLeft: "10px" }}>
                    <input
                      type="checkbox"
                      {...register("rd_autoRenewal")}
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              </label>
            </div>
          </>
        )}

        <div className="form-group checkbox-group">
          {frequencyValue !== "One Time" && (
            <div className="form-group checkbox-group">
              <label className="checkbox-row">
                <div style={{ display: "flex" }}>
                  <div>
                    <span style={{ color: "var(--ink)" }}>Auto mark paid</span>
                  </div>
                  <div style={{ marginTop: "-5px", marginLeft: "10px" }}>
                    <input
                      style={{ background: "transparent" }}
                      type="checkbox"
                      {...register("isAutoMark")}
                    />
                  </div>
                </div>
              </label>
            </div>
          )}

          <div className="form-group checkbox-group">
            <label className="checkbox-row">
              <div style={{ display: "flex" }}>
                <div>
                  <span style={{ color: "var(--ink)" }}>Reminder</span>
                </div>
                <div style={{ marginTop: "-5px", marginLeft: "10px" }}>
                  <input
                    style={{ background: "transparent" }}
                    type="checkbox"
                    {...register("reminderEnabled")}
                    disabled={isSubmitting || submitting}
                  />
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* PPF specific fields */}
        {selectedCategory === "PPF" && (
          <>
            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>{t('investments.investmentDate')}</label>
              <input
                style={{ color: "var(--ink)" }}
                type="date"
                {...register("ppf_investmentDate", {
                  required: "Investment date is required",
                })}
                disabled={isSubmitting}
              />
              {errors.ppf_investmentDate && (
                <span className="error">{errors.ppf_investmentDate.message}</span>
              )}
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>{t('investments.contribution')}</label>
              <input
                style={{ color: "var(--ink)" }}
                type="number"
                step="0.01"
                min="0"
                {...register("ppf_initialContribution", {
                  required: "Initial contribution is required",
                  valueAsNumber: true,
                  min: { value: 0.01, message: "Enter a valid amount" },
                })}
                disabled={isSubmitting}
              />
              {errors.ppf_initialContribution && (
                <span className="error">{errors.ppf_initialContribution.message}</span>
              )}
            </div>
          </>
        )}

        {/* Savings Account specific fields */}
        {selectedCategory === "Savings Account" && (
          <>
            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>{t('investments.bankInstitution')}</label>
              <input type="text" style={{ color: "var(--ink)" }} {...register("savings_bankName")} disabled={isSubmitting} />
            </div>
            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>{t('investments.accountName')}</label>
              <input type="text" style={{ color: "var(--ink)" }} {...register("savings_accountName")} disabled={isSubmitting} />
            </div>
            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>{t('investments.currentBalance')}</label>
              <input type="number" step="0.01" min="0" style={{ color: "var(--ink)" }} {...register("savings_initialBalance", { valueAsNumber: true })} disabled={isSubmitting} />
            </div>
            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>{t('investments.interestRate')}</label>
              <input type="number" step="0.01" min="0" style={{ color: "var(--ink)" }} {...register("savings_interestRate", { valueAsNumber: true })} disabled={isSubmitting} />
            </div>
            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>{t('investments.investmentDate')}</label>
              <input type="date" style={{ color: "var(--ink)" }} {...register("savings_investmentDate")} disabled={isSubmitting} />
            </div>
            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>Account Last 4 digits</label>
              <input type="text" style={{ color: "var(--ink)" }} {...register("savings_accountLast4")} maxLength={4} disabled={isSubmitting} />
            </div>
          </>
        )}

        {/* T-Bill specific fields */}
        {selectedCategory === "T-Bill" && (
          <>
            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>{t('investments.investmentDate')}</label>
              <input type="date" style={{ color: "var(--ink)" }} {...register("tbill_investmentDate", { required: "Investment date is required" })} disabled={isSubmitting} />
              {errors.tbill_investmentDate && <span className="error">{errors.tbill_investmentDate.message}</span>}
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>Tenure</label>
              <select style={{ color: "var(--ink)" }} {...register("tbill_tenure")} disabled={isSubmitting}>
                <option value="">Select tenure</option>
                <option value="91">91 Days</option>
                <option value="182">182 Days</option>
                <option value="364">364 Days</option>
              </select>
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>{t('investments.faceValue')}</label>
              <input type="number" step="0.01" min="0" style={{ color: "var(--ink)" }} {...register("tbill_faceValue", { valueAsNumber: true })} disabled={isSubmitting} />
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>{t('investments.purchasePrice')}</label>
              <input type="number" step="0.01" min="0" style={{ color: "var(--ink)" }} {...register("tbill_purchasePrice", { valueAsNumber: true })} disabled={isSubmitting} />
            </div>

            <div className="form-group">
              <label style={{ color: "var(--ink)" }}>{t('investments.yieldRate')}</label>
              <input type="number" step="0.01" min="0" style={{ color: "var(--ink)" }} {...register("tbill_yieldRate", { valueAsNumber: true })} disabled={isSubmitting} />
            </div>
          </>
        )}

        {reminderEnabled && (
          <div className="form-group">
            <label style={{ color: "var(--ink)" }}>Monthly Reminder *</label>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span style={{ color: "var(--ink)" }}>Every month on day</span>
              <input
                style={{ color: "var(--ink)", width: 90 }}
                type="number"
                min="1"
                max="31"
                step="1"
                placeholder="e.g. 15"
                {...register("reminderDate", {
                  required: "Reminder day is required when reminder is enabled",
                  setValueAs: (value) => {
                    if (value === "" || value == null) return ""
                    const day = Number(value)
                    return Number.isInteger(day) && day >= 1 && day <= 31
                      ? String(day).padStart(2, "0")
                      : String(value)
                  },
                  validate: (value) => {
                    const day = Number(value)
                    return (Number.isInteger(day) && day >= 1 && day <= 31)
                      || "Enter a day between 1 and 31"
                  },
                })}
                disabled={isSubmitting || submitting}
              />
            </div>
            {errors.reminderDate && (
              <span className="error">{errors.reminderDate.message}</span>
            )}
          </div>
        )}

        <div className="form-group form-group-full">
          <label style={{ color: "var(--ink)" }}>Notes</label>
          <textarea
            style={{ color: "var(--ink)" }}
            rows={4}
            {...register("notes")}
          />
        </div>

        {fundingError && (
          <div className="funding-preview-error" role="alert">
            {fundingError}
          </div>
        )}

        {fundingPreview && (
          <FundingPreview
            preview={fundingPreview}
            isConfirming={isSubmitting || submitting}
            canConfirmHistorical={auth?.user?.role === "owner" || auth?.user?.role === "editor"}
            onConfirmHistorical={handleConfirmHistorical}
            onCancelHistorical={handleCancelHistorical}
          />
        )}

        <div className="form-actions">
          <button
            style={{ color: "var(--ink)" }}
            type="button"
            className="button secondary"
            onClick={() => !isSubmitting && handleModalClose()}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="button primary"
            disabled={isSubmitting || fundingPreviewLoading}
            aria-busy={isSubmitting || fundingPreviewLoading}
          >
            {isSubmitting ? (
              <span
                style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
              >
                <svg
                  className="spinner"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    strokeWidth="3"
                    stroke="#fff"
                    strokeOpacity="0.3"
                    fill="none"
                  />
                  <path
                    d="M22 12a10 10 0 0 0-10-10"
                    stroke="#fff"
                    strokeWidth="3"
                    fill="none"
                  />
                </svg>
                <span>{initialValues ? "Updating..." : "Saving..."}</span>
              </span>
            ) : initialValues ? (
              "Update Investment"
            ) : fundingPreview?.requiresHistoricalConfirmation ? (
              "Confirm & Add Investment"
            ) : (
              "Add Investment"
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
