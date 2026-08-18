import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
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
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MarkPaidFormValues>({
    defaultValues: {
      paidDate: bill?.paidDate ?? new Date().toISOString().slice(0, 10),
      paymentMethod: t("bills.paymentMethodCredit"),
      notes: "",
    },
  });

  useEffect(() => {
    reset({
      paidDate: bill?.paidDate ?? new Date().toISOString().slice(0, 10),
      paymentMethod: t("bills.paymentMethodCredit"),
      notes: "",
    });
  }, [bill, reset, t]);

  const handleSubmitForm = handleSubmit((values) => onConfirm(values));

  if (!open) return null;

  return (
    <Modal title={t("bills.markBillPaid")} onClose={onClose}>
      <form className="modal-form" onSubmit={handleSubmitForm}>
        <div className="modal-grid">
          <label>
            {t("bills.bill")}
            <input value={bill?.title ?? ""} disabled />
          </label>
          <label>
            {t("bills.amount")}
            <input
              value={bill ? `₹${bill.amount.toLocaleString()}` : ""}
              disabled
            />
          </label>
          <label>
            {t("bills.paidDate")}
            <input type="date" {...register("paidDate", { required: true })} />
            {errors.paidDate && (
              <span className="form-error">{t("bills.selectPaidDate")}</span>
            )}
          </label>
          <label>
            {t("bills.paymentMethod")}
            <div className="input-with-icon">
              <CreditCard size={16} />
              <select {...register("paymentMethod", { required: true })}>
                <option value={t("bills.paymentMethodCredit")}>{t("bills.paymentMethodCredit")}</option>
                <option value={t("bills.paymentMethodDebit")}>{t("bills.paymentMethodDebit")}</option>
                <option value={t("bills.paymentMethodUpi")}>{t("bills.paymentMethodUpi")}</option>
                <option value={t("bills.paymentMethodNetBanking")}>{t("bills.paymentMethodNetBanking")}</option>
              </select>
            </div>
          </label>
          <label className="full-width">
            {t("bills.notes")}
            <textarea
              {...register("notes")}
              rows={3}
              placeholder={t("bills.optionalPaymentNotes")}
            />
          </label>
        </div>

        <div className="modal-actions">
          <button type="submit" className="primary-btn" disabled={isSubmitting}>
            {t("bills.confirmPaid")}
          </button>
        </div>
      </form>
    </Modal>
  );
}
