import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { X, CreditCard, Loader2 } from "lucide-react";
import type { Bill } from "../../types/bill";
import Modal from "./Modal";

interface MarkPaidModalProps {
  open: boolean;
  bill: Bill | null;
  onClose: () => void;
  onConfirm: (data: {
    paidDate: string;
    paymentMethod: string;
    notes: string;
  }) => void;
}

interface MarkPaidFormValues {
  paidDate: string;
  paymentMethod: string;
  notes: string;
}

export default function MarkPaidModal({
  open,
  bill,
  onClose,
  onConfirm,
}: MarkPaidModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MarkPaidFormValues>({
    defaultValues: {
      paidDate: bill?.paidDate ?? new Date().toISOString().slice(0, 10),
      paymentMethod: "Credit Card",
      notes: "",
    },
  });

  useEffect(() => {
    reset({
      paidDate: bill?.paidDate ?? new Date().toISOString().slice(0, 10),
      paymentMethod: "Credit Card",
      notes: "",
    });
  }, [bill, reset]);

  const handleSubmitForm = handleSubmit((values) => onConfirm(values));

  if (!open) return null;

  return (
    <Modal title={"Mark bill paid"} onClose={onClose}>
      <form className="modal-form" onSubmit={handleSubmitForm}>
        <div className="modal-grid">
          <label>
            Bill
            <input value={bill?.title ?? ""} disabled />
          </label>
          <label>
            Amount
            <input
              value={bill ? `₹${bill.amount.toLocaleString()}` : ""}
              disabled
            />
          </label>
          <label>
            Paid date
            <input type="date" {...register("paidDate", { required: true })} />
            {errors.paidDate && (
              <span className="form-error">Select a paid date</span>
            )}
          </label>
          <label>
            Payment method
            <div className="input-with-icon">
              <CreditCard size={16} />
              <select {...register("paymentMethod", { required: true })}>
                <option value="Credit Card">Credit Card</option>
                <option value="Debit Card">Debit Card</option>
                <option value="UPI">UPI</option>
                <option value="Net Banking">Net Banking</option>
              </select>
            </div>
          </label>
          <label className="full-width">
            Notes
            <textarea
              {...register("notes")}
              rows={3}
              placeholder="Optional payment notes"
            />
          </label>
        </div>

        <div className="modal-actions">
          <button type="submit" className="primary-btn" disabled={isSubmitting}>
            Confirm Paid
          </button>
        </div>
      </form>
    </Modal>
  );
}
