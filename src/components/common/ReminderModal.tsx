import { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import type { Reminder, Bill } from "../../types/bill";
import Modal from "./Modal";

interface ReminderModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Reminder) => void;
  reminder?: Reminder | null;
  bills?: Bill[];
}

interface ReminderFormValues {
  billName: string;
  billId?: string;
  amount: number;
  dueDate: string;
  reminderType: "push";
  reminderDays: number;
  reminderTime: string;
  pushNotification: boolean;
  email: boolean;
  sms: boolean;
  repeat: boolean;
  daysBefore?: number;
}

export default function ReminderModal({
  open,
  onClose,
  onSubmit,
  reminder,
  bills = [],
}: ReminderModalProps) {
  const { t } = useTranslation();
  const filteredBills = useMemo(
    () => bills?.filter((b) => b.status.toLowerCase() !== "paid") ?? [],
    [bills],
  );

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ReminderFormValues>({
    defaultValues: {
      billName: "",
      billId: undefined,
      amount: 0,
      dueDate: "",
      reminderType: "push",
      reminderDays: 2,
      reminderTime: "08:00",
      pushNotification: true,
      email: false,
      sms: false,
      repeat: false,
    },
  });

  const reminderType = watch("reminderType");
  const billId = watch("billId");

  useEffect(() => {
    if (reminder) {
      const matched = filteredBills.find(
        (b) => b.name === reminder.billName || b.title === reminder.billName,
      );
      reset({
        billName: reminder.billName,
        billId: matched?._id ?? undefined,
        amount: reminder.amount,
        dueDate: reminder.dueDate ? dayjs(reminder.dueDate).format("YYYY-MM-DD") : "",
        reminderType: 'push',
        reminderDays: reminder.reminderDays ?? 2,
        reminderTime: reminder.reminderTime,
        pushNotification: reminder.pushNotification,
        email: reminder.email,
        sms: reminder.sms,
        repeat: reminder.repeat,
      });
    } else {
      reset({
        billName: "",
        billId: undefined,
        amount: 0,
        dueDate: "",
        reminderType: "push",
        reminderDays: 2,
        reminderTime: "08:00",
        pushNotification: true,
        email: false,
        sms: false,
        repeat: false,
      });
    }
  }, [reminder, reset]);

  useEffect(() => {
    if (!billId) {
      setValue("amount", 0);
      setValue("dueDate", "");
      return;
    }
    const sel = filteredBills.find((b) => b._id === billId) || bills.find((b) => b._id === billId);
    if (sel) {
      setValue("amount", sel.amount ?? 0);
      setValue("dueDate", sel.dueDate ? dayjs(sel.dueDate).format("YYYY-MM-DD") : "");
    }
  }, [billId, filteredBills, bills, setValue]);

 const submitForm = handleSubmit((values) => {
  const chosenBill = (filteredBills.find((b) => b._id === values.billId) || bills.find((b) => b._id === values.billId));
  onSubmit({
    billId: values.billId,
    reminderType:'push', // "push", "email", "sms", or "all"
    daysBefore: Number(values.reminderDays) ??1, // numeric days
    reminderTime: values.reminderTime, // "HH:mm" format
    pushEnabled: Boolean(values.pushNotification),
    emailEnabled: Boolean(values.email),
    smsEnabled: Boolean(values.sms),
  });
});

  if (!open) return null;

  return (
    <Modal title={reminder ? t("bills.editReminder") : t("bills.addReminderModal")} onClose={onClose}>
      <form className="modal-form" onSubmit={submitForm}>
        <div className="modal-grid">
          <label>
           {t("bills.bill")}
           {filteredBills.length > 0 ? (
             <Controller
               name="billId"
               control={control}
               rules={{ required: true }}
               render={({ field }) => (
                 <select
                   {...field}
                   value={field.value || ""}
                   onChange={(event) => {
                     field.onChange(event);
                     const selectedId = event.target.value;
                     if (!selectedId) {
                       setValue("amount", 0);
                       setValue("dueDate", "");
                       return;
                     }
                     const selectedBill = filteredBills.find((b) => b._id === selectedId) || bills.find((b) => b._id === selectedId);
                     if (selectedBill) {
                       setValue("amount", selectedBill.amount ?? 0);
                       setValue("dueDate", selectedBill.dueDate ? dayjs(selectedBill.dueDate).format("YYYY-MM-DD") : "");
                     }
                   }}
                 >
                   <option value="">{t("bills.selectBill")}</option>
                   {filteredBills.map((b) => (
                     <option key={b._id} value={b._id}>
                       {b.name || b.title}
                     </option>
                   ))}
                 </select>
               )}
             />
           ) : (
             <input {...register("billName", { required: true })} placeholder={t("bills.billNamePlaceholder")} />
           )}
           {(errors.billId || errors.billName) && <span className="form-error">{t("bills.required")}</span>}
          </label>

          <label>
           {t("bills.amount")}
           <input type="number" step="1" {...register("amount", { required: true, min: 1 })} readOnly placeholder="₹4200" />
           {errors.amount && <span className="form-error">{t("bills.validAmount")}</span>}
          </label>

          <label>
           {t("bills.dueDate")}
           <input type="date" {...register("dueDate", { required: true })} readOnly/>
           {errors.dueDate && <span className="form-error">{t("bills.selectDueDate")}</span>}
          </label>

           <label>
             {t("bills.daysBeforeDue")}
             <input type="number" {...register("reminderDays", { min: 1, valueAsNumber: true })} />
           </label>

          <label>
           {t("bills.reminderTime")}
           <input type="time" {...register("reminderTime", { required: true })} />
           {errors.reminderTime && <span className="form-error">{t("bills.addReminderTime")}</span>}
          </label>

          <label className="checkbox-label">
           <input type="checkbox" {...register("pushNotification")} />
           {t("bills.pushNotification")}
          </label>

          <label className="checkbox-label full-width">
           <input type="checkbox" {...register("repeat")} />
           {t("bills.repeatReminder")}
          </label>
        </div>

        <div className="modal-actions">
          <button type="submit" className="primary-btn" disabled={isSubmitting}>
           {t("bills.saveReminder")}
          </button>
        </div>
      </form>
    </Modal>
  );
}
