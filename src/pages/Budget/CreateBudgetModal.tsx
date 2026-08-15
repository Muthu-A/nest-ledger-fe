import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import Modal from "../../components/common/Modal";

interface BudgetFormData {
  month: string;
  category: string;
  budgetAmount: number;
  notes: string;
}

interface CreateBudgetModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: BudgetFormData) => Promise<void> | void;
  initialData?: BudgetFormData | null;
}

const categories = [
  "Food",
  "Transport",
  "Rent",
  "EMI",
  "Utilities",
  "Shopping",
  "Medical",
  "Education",
  "Entertainment",
  "Travel",
  "Others",
];

export default function CreateBudgetModal({
  open,
  onClose,
  onSubmit,
  initialData,
}: CreateBudgetModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BudgetFormData>();

  useEffect(() => {
    if (initialData) {
      reset(initialData);
    } else {
      reset({
        month: new Date().toISOString().slice(0, 7),
        category: "",
        budgetAmount: 0,
        notes: "",
      });
    }
  }, [initialData, reset]);

  if (!open) return null;

  const submitHandler = async (data: BudgetFormData) => {
    await onSubmit(data);
  };

  return (
    <Modal title={initialData ? "Edit Budget" : "Create Budget"} onClose={onClose} modalStyle={{ width: "500px" }}>
      <form onSubmit={handleSubmit(submitHandler)} className="form-grid">
        <div className="form-group">
          <label style={{ color: "var(--ink)" }}>Month *</label>
          <input
            style={{ color: "var(--ink)" }}
            type="month"
            {...register("month", {
              required: "Month is required",
            })}
            disabled={isSubmitting}
          />
          {errors.month && (
            <span className="error">{errors.month.message}</span>
          )}
        </div>

        <div className="form-group">
          <label style={{ color: "var(--ink)" }}>Category *</label>
          <select
            style={{ color: "var(--ink)" }}
            {...register("category", {
              required: "Category is required",
            })}
            disabled={isSubmitting}
          >
            <option style={{ color: "var(--ink)" }} value="">Select Category</option>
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
          <label style={{ color: "var(--ink)" }}>Budget Amount *</label>
          <input
            style={{ color: "var(--ink)" }}
            type="number"
            placeholder="Enter amount"
            {...register("budgetAmount", {
              required: "Budget amount is required",
              valueAsNumber: true,
              min: {
                value: 1,
                message: "Amount must be greater than 0",
              },
            })}
            disabled={isSubmitting}
          />
          {errors.budgetAmount && (
            <span className="error">{errors.budgetAmount.message}</span>
          )}
        </div>

        <div className="form-actions">
          <button
            style={{ color: "var(--ink)" }}
            type="button"
            className="button secondary"
            onClick={() => !isSubmitting && onClose()}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="button primary"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
          >
            {isSubmitting ? (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                <Loader2 size={16} className="animate-spin" />
                <span>{initialData ? "Updating..." : "Saving..."}</span>
              </span>
            ) : (
              initialData ? "Update Budget" : "Create Budget"
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
