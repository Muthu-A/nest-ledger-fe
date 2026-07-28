import { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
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
    <Modal title={reminder ? "Edit reminder" : "Add reminder"} onClose={onClose}>
      <form className="modal-form" onSubmit={submitForm}>
        <div className="modal-grid">
          <label>
            Bill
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
                    <option value="">Select bill</option>
                    {filteredBills.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name || b.title}
                      </option>
                    ))}
                  </select>
                )}
              />
            ) : (
              <input {...register("billName", { required: true })} placeholder="Electricity Bill" />
            )}
            {(errors.billId || errors.billName) && <span className="form-error">Required</span>}
          </label>

          <label>
            Amount
            <input type="number" step="1" {...register("amount", { required: true, min: 1 })} readOnly placeholder="₹4200" />
            {errors.amount && <span className="form-error">Enter a valid amount</span>}
          </label>

          <label>
            Due date
            <input type="date" {...register("dueDate", { required: true })} readOnly/>
            {errors.dueDate && <span className="form-error">Select a due date</span>}
          </label>
{/* 
          <label>
            Reminder type
            <select {...register("reminderType", { required: true })}>
              <option value="Before Due Date">Before Due Date</option>
              <option value="Same Day">Same Day</option>
              <option value="Custom">Custom</option>
            </select>
          </label> */}

           <label>
              Days before due
              <input type="number" {...register("reminderDays", { min: 1, valueAsNumber: true })} />
            </label>

          {/* {reminderType === "Custom" && (
            <label>
              Days before due
              <input type="number" {...register("reminderDays", { min: 1, valueAsNumber: true })} />
            </label>
          )} */}

          <label>
            Reminder time
            <input type="time" {...register("reminderTime", { required: true })} />
            {errors.reminderTime && <span className="form-error">Add a reminder time</span>}
          </label>

          <label className="checkbox-label">
            <input type="checkbox" {...register("pushNotification")} />
            Push notification
          </label>

          <label className="checkbox-label full-width">
            <input type="checkbox" {...register("repeat")} />
            Repeat reminder
          </label>
        </div>

        <div className="modal-actions">
          <button type="submit" className="primary-btn" disabled={isSubmitting}>
            Save reminder
          </button>
        </div>
      </form>
    </Modal>
  );
}
