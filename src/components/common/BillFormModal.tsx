import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { X, CalendarDays, Loader2 } from "lucide-react";
import type { Bill } from "../../types/bill";
import Modal from "./Modal";

interface BillFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Bill) => void;
  bill?: Bill | null;
}

interface BillFormValues {
  name: string;
  category: string;
  amount: number;
  dueDate: string;
  recurring: boolean;
  frequency: "Monthly" | "Weekly" | "Yearly" | "Custom";
  autoPay: boolean;
  reminder: string;
  notes: string;
}

const frequencies = ["Monthly", "Weekly", "Yearly", "Custom"] as const;

export default function BillFormModal({
  open,
  onClose,
  onSubmit,
  bill,
}: BillFormModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BillFormValues>({
    defaultValues: {
      name: "",
      category: "",
      amount: 0,
      dueDate: "",
      recurring: true,
      frequency: "Monthly",
      autoPay: false,
      reminder: "2 days before",
      notes: "",
    },
  });

  useEffect(() => {
    if (bill) {
      reset({
        name: bill.name,
        category: bill.category,
        amount: bill.amount,
        dueDate: bill.dueDate,
        recurring: bill.recurring,
        frequency: bill.frequency,
        autoPay: bill.autoPay,
        reminder: bill.reminder,
        notes: bill.notes ?? "",
      });
    } else {
      reset({
        name: "",
        category: "",
        amount: 0,
        dueDate: "",
        recurring: true,
        frequency: "Monthly",
        autoPay: false,
        reminder: "2 days before",
        notes: "",
      });
    }
  }, [bill, reset]);

  const submitForm = handleSubmit((values) => {
    const billId = bill?._id ?? ``;
    onSubmit({
      _id: billId,
      id: billId,
      name: values.name,
      category: values.category,
      amount: values.amount,
      dueDate: values.dueDate,
      reminder: values.reminder,
      status: "upcoming",
      autoPay: values.autoPay,
      recurring: values.recurring,
      frequency: values.frequency,
      notes: values.notes,
      icon: undefined,
    });
  });

  if (!open) return null;

  return (
    <Modal title={bill ? "Edit bill" : "Add bill"} onClose={onClose}>
      <form className="modal-form" onSubmit={submitForm}>
        <div className="modal-grid">
          <label>
            Bill name
            <input
              {...register("name", { required: true })}
              placeholder="Electricity Bill"
            />
            {errors.name && <span className="form-error">Required</span>}
          </label>
          <label>
            Category
            <input
              {...register("category", { required: true })}
              placeholder="Utilities"
            />
            {errors.category && <span className="form-error">Required</span>}
          </label>
          <label>
            Amount
            <input
              type="number"
              step="1"
              {...register("amount", { required: true, min: 1 })}
              placeholder="₹1500"
            />
            {errors.amount && (
              <span className="form-error">Enter a valid amount</span>
            )}
          </label>
          <label>
            Due date
            <div className="input-with-icon">
              <input type="date" {...register("dueDate", { required: true })} />
            </div>
            {errors.dueDate && (
              <span className="form-error">Select a due date</span>
            )}
          </label>
          <label>
            Frequency
            <select {...register("frequency", { required: true })}>
              {frequencies.map((frequency) => (
                <option key={frequency} value={frequency}>
                  {frequency}
                </option>
              ))}
            </select>
          </label>
          <div className="checkbox-group">
            <label className="checkbox-row">
              <span>Auto pay enabled</span>
              <input type="checkbox" {...register("autoPay")} />
            </label>

            <label className="checkbox-row">
              <span>Recurring</span>
              <input type="checkbox" {...register("recurring")} />
            </label>
          </div>
          {/* <label>
            Reminder
            <input {...register("reminder")} placeholder="2 days before" />
          </label> */}
          <label className="full-width">
            Notes
            <textarea
              {...register("notes")}
              rows={3}
              placeholder="Optional notes"
            />
          </label>
        </div>

        <div className="modal-actions">
          <button type="submit" className="primary-btn" disabled={isSubmitting} aria-busy={isSubmitting}>
            {isSubmitting ? (
              <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                <Loader2 size={16} className="animate-spin" />
                <span>{bill ? "Saving..." : "Adding..."}</span>
              </span>
            ) : bill ? (
              "Save changes"
            ) : (
              "Add bill"
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
