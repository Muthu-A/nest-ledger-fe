import { useEffect } from "react";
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
}

interface InvestmentFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: InvestmentFormValues) => Promise<unknown> | void;
  initialValues?: Partial<Investment>;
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

export default function InvestmentForm({
  open,
  onClose,
  onSubmit,
  initialValues,
}: InvestmentFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<InvestmentFormValues>({
    defaultValues: {
      investmentName: "",
      category: "Gold",
      amountInvested: "",
      currentValue: "",
      platform: "",
      purchaseDate: new Date().toISOString().slice(0, 10),
      frequency: "One Time",
      reminderEnabled: true,
      reminderDate: "",
      notes: "",
    },
  });

  const reminderEnabled = watch("reminderEnabled");

  const resetForm = () => {
    reset({
      investmentName: "",
      category: "Gold",
      amountInvested: "",
      currentValue: "",
      platform: "",
      purchaseDate: new Date().toISOString().slice(0, 10),
      frequency: "One Time",
      reminderEnabled: true,
      reminderDate: "",
      notes: "",
    });
  };

  useEffect(() => {
    if (initialValues) {
      reset({
        investmentName: initialValues.investmentName || "",
        category: initialValues.category || "Gold",
        amountInvested: initialValues.amountInvested ? String(initialValues.amountInvested) : "",
        currentValue: initialValues.currentValue ? String(initialValues.currentValue) : "",
        platform: initialValues.platform || "",
        purchaseDate: initialValues.purchaseDate
          ? initialValues.purchaseDate.slice(0, 10)
          : new Date().toISOString().slice(0, 10),
        frequency: initialValues.frequency || "One Time",
        reminderEnabled: initialValues.reminderEnabled ?? true,
        reminderDate: initialValues.reminderDate ? new Date(initialValues.reminderDate).toISOString().split("T")[0] : "",
        notes: initialValues.notes || "",
      });
    } else {
      resetForm();
    }
  }, [initialValues, reset]);

  const handleFormSubmit = async (data: InvestmentFormValues) => {
    await onSubmit(data);
    resetForm();
  };

  if (!open) return null;

  return (
    <Modal
      title={initialValues ? "Edit Investment" : "Add Investment"}
      onClose={onClose}
      modalStyle={{ width: "500px", maxHeight: "85vh" }}
      contentStyle={{ maxHeight: "calc(85vh - 110px)", overflowY: "auto" }}
    >
      <form className="form-grid" onSubmit={handleSubmit(handleFormSubmit)}>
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
