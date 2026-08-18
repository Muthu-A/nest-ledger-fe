import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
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
  const { t } = useTranslation();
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
    <Modal title={bill ? t("bills.editBill") : t("bills.addBillButton")} onClose={onClose}>
      <form className="modal-form" onSubmit={submitForm}>
        <div className="modal-grid">
          <label>
            {t("bills.billName")}
            <input
              {...register("name", { required: true })}
              placeholder={t("bills.billNamePlaceholder")}
            />
            {errors.name && <span className="form-error">{t("bills.required")}</span>}
          </label>
          <label>
            {t("bills.category")}
            <input
              {...register("category", { required: true })}
              placeholder={t("bills.categoryPlaceholder")}
            />
            {errors.category && <span className="form-error">{t("bills.required")}</span>}
          </label>
          <label>
            {t("bills.amount")}
            <input
              type="number"
              step="1"
              {...register("amount", { required: true, min: 1 })}
              placeholder="₹1500"
            />
            {errors.amount && (
              <span className="form-error">{t("bills.validAmount")}</span>
            )}
          </label>
          <label>
            {t("bills.dueDate")}
            <div className="input-with-icon">
              <input type="date" {...register("dueDate", { required: true })} />
            </div>
            {errors.dueDate && (
              <span className="form-error">{t("bills.selectDueDate")}</span>
            )}
          </label>
          <label>
            {t("bills.frequency")}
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
              <span>{t("bills.autoPayEnabledLabel")}</span>
              <input type="checkbox" {...register("autoPay")} />
            </label>

            <label className="checkbox-row">
              <span>{t("bills.recurring")}</span>
              <input type="checkbox" {...register("recurring")} />
            </label>
          </div>
          <label className="full-width">
            {t("bills.notes")}
            <textarea
              {...register("notes")}
              rows={3}
              placeholder={t("bills.optionalNotes")}
            />
          </label>
        </div>

        <div className="modal-actions">
          <button type="submit" className="primary-btn" disabled={isSubmitting} aria-busy={isSubmitting}>
            {isSubmitting ? (
              <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                <Loader2 size={16} className="animate-spin" />
                <span>{bill ? t("bills.saving") : t("bills.adding")}</span>
              </span>
            ) : bill ? (
              t("bills.saveChanges")
            ) : (
              t("bills.addBillButton")
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
