import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import Modal from "../../components/common/Modal";
import type {
  Investment,
  InvestmentCategory,
  InvestmentFrequency,
} from "../../types/investment";

interface InvestmentFormValues {
  investmentName: string;
  category: InvestmentCategory;
  amountInvested: string;
  currentValue: string;
  platform?: string;
  purchaseDate: string;
  frequency: InvestmentFrequency;
  reminderEnabled: boolean;
  reminderDate?: string;
  notes?: string;
  actionMode?: "existing" | "new";
}

interface InvestmentFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: InvestmentFormValues) => Promise<unknown> | void;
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
  if (normalized.includes("other")) return "others";

  return normalized;
};

const getDefaultFormValues = (category: InvestmentCategory = "Gold"): InvestmentFormValues => ({
  investmentName: "",
  category,
  amountInvested: "",
  currentValue: "",
  platform: "",
  purchaseDate: new Date().toISOString().slice(0, 10),
  frequency: "One Time",
  reminderEnabled: true,
  reminderDate: "",
  notes: "",
  actionMode: "new",
});

const buildFormValuesFromInvestment = (
  investment: Partial<Investment>,
  category: InvestmentCategory,
): InvestmentFormValues => ({
  investmentName: investment.investmentName || "",
  category: (investment.category as InvestmentCategory) || category,
  amountInvested: investment.amountInvested ? String(investment.amountInvested) : "",
  currentValue: investment.currentValue ? String(investment.currentValue) : "",
  platform: investment.platform || "",
  purchaseDate: investment.purchaseDate
    ? investment.purchaseDate.slice(0, 10)
    : new Date().toISOString().slice(0, 10),
  frequency: investment.frequency || "One Time",
  reminderEnabled: investment.reminderEnabled ?? true,
  reminderDate: investment.reminderDate
    ? new Date(investment.reminderDate).toISOString().split("T")[0]
    : "",
  notes: investment.notes || "",
  actionMode: "existing",
});

export default function InvestmentForm({
  open,
  onClose,
  onSubmit,
  initialValues,
  existingInvestments,
}: InvestmentFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<InvestmentFormValues>({
    defaultValues: getDefaultFormValues(),
  });

  const [actionMode, setActionMode] = useState<"existing" | "new">("existing");
  const reminderEnabled = watch("reminderEnabled");
  const selectedCategory = watch("category");

  const resetForm = () => {
    setActionMode("new");
    reset(getDefaultFormValues());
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
      reset(getDefaultFormValues((categoryValue as InvestmentCategory) || "Gold"));
      setActionMode("new");
      return;
    }

    reset(buildFormValuesFromInvestment(matchingInvestment, (categoryValue as InvestmentCategory) || "Gold"));
    setActionMode("existing");
  };

  useEffect(() => {
    if (initialValues) {
      reset(buildFormValuesFromInvestment(initialValues, initialValues.category as InvestmentCategory || "Gold"));
      setActionMode("existing");
      return;
    }

    if (!selectedCategory) {
      reset(getDefaultFormValues("Gold"));
      setActionMode("new");
      return;
    }

    const matchingInvestment = getMatchingInvestment(String(selectedCategory));

    if (matchingInvestment) {
      reset(buildFormValuesFromInvestment(matchingInvestment, selectedCategory as InvestmentCategory));
      setActionMode("existing");
      return;
    }

    reset(getDefaultFormValues(selectedCategory as InvestmentCategory));
    setActionMode("new");
  }, [initialValues, selectedCategory, existingInvestments, reset]);

  const handleFormSubmit = async (data: InvestmentFormValues) => {
    await onSubmit({ ...data, actionMode });
    resetForm();
  };

  if (!open) return null;

  const hasExistingCategoryMatch = Boolean(
    !initialValues && selectedCategory && getMatchingInvestment(String(selectedCategory)),
  );

  return (
    <Modal
      title={initialValues ? "Edit Investment" : "Add Investment"}
      onClose={onClose}
      modalStyle={{ width: "500px", maxHeight: "85vh" }}
      contentStyle={{ maxHeight: "calc(85vh - 110px)", overflowY: "auto" }}
    >
      <form className="form-grid" onSubmit={handleSubmit(handleFormSubmit)}>
        {hasExistingCategoryMatch && (
          <div className="form-group form-group-full" style={{marginTop:'-30px'}}>
            <label style={{ color: "var(--ink)" }}>Investment option</label>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 8 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--ink)" }}>
                <input
                  type="radio"
                  checked={actionMode === "existing"}
                  onChange={() => applyExistingInvestment(String(selectedCategory))}
                />
                <span>Add with existing</span>
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--ink)" }}>
                <input
                  type="radio"
                  checked={actionMode === "new"}
                  onChange={() => {
                    reset(getDefaultFormValues(selectedCategory as InvestmentCategory));
                    setActionMode("new");
                  }}
                />
                <span>Make it as new investment</span>
              </label>
            </div>
          </div>
        )}

        <div className="form-group">
          <label style={{ color: "var(--ink)" }}>Investment Name *</label>
          <input
            style={{ color: "var(--ink)" }}
            type="text"
            {...register("investmentName", { required: "Investment name is required" })}
          />
          {errors.investmentName && <span className="error">{errors.investmentName.message}</span>}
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

        <div className="form-group">
          <label style={{ color: "var(--ink)" }}>Amount Invested *</label>
          <input
            style={{ color: "var(--ink)" }}
            type="number"
            min="0"
            step="0.01"
            {...register("amountInvested", {
              required: "Amount invested is required",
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
            {...register("currentValue", {
              required: "Current value is required",
              valueAsNumber: true,
              min: { value: 0, message: "Enter a valid value" },
            })}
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
          />
          {errors.purchaseDate && (
            <span className="error">{errors.purchaseDate.message}</span>
          )}
        </div>

        <div className="form-group">
          <label style={{ color: "var(--ink)" }}>Frequency *</label>
          <select
            style={{ color: "var(--ink)" }}
            {...register("frequency", { required: "Frequency is required" })}
          >
            {frequencies.map((frequency) => (
              <option key={frequency} value={frequency}>
                {frequency}
              </option>
            ))}
          </select>
          {errors.frequency && (
            <span className="error">{errors.frequency.message}</span>
          )}
        </div>

        <div className="form-group checkbox-group">
          <label className="checkbox-row">
            <div style={{display:'flex'}}>
              <div>
                <span style={{ color: "var(--ink)" }}>Reminder</span>
              </div>
              <div style={{marginTop:'-5px',marginLeft:'10px'}}>
                <input
                style={{background:'transparent'}}
                  type="checkbox"
                  {...register("reminderEnabled")}
                  checked
                />
              </div>
            </div>
          </label>
        </div>

        {reminderEnabled && (
          <div className="form-group">
            <label style={{ color: "var(--ink)" }}>Reminder Date *</label>
            <input
              style={{ color: "var(--ink)" }}
              type="date"
              {...register("reminderDate", {
                required: "Reminder date is required when reminder is enabled",
              })}
            />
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

        <div className="form-actions">
          <button
            style={{ color: "var(--ink)" }}
            type="button"
            className="button secondary"
            onClick={onClose}
          >
            Cancel
          </button>
          <button type="submit" className="button primary">
            {initialValues ? "Update Investment" : "Add Investment"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
