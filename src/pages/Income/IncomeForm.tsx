import { Loader2 } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";

interface IncomeFormProps {
  onCreate: (income: any) => Promise<void> | void;
  onClose?: () => void;
  initialValues?: Partial<any>;
  loading?: boolean;
}

export default function IncomeForm({
  onCreate,
  onClose,
  initialValues,
  loading = false,
}: IncomeFormProps) {
  const dateInputRef = useRef<any>(null);
  const [source, setSource] = useState(initialValues?.source || "Salary");
  const [amount, setAmount] = useState(
    initialValues?.amount ? String(initialValues.amount) : "",
  );
  const [date, setDate] = useState(
    initialValues?.date
      ? new Date(initialValues.date).toISOString().split("T")[0]
      : "",
  );
  const [notes, setNotes] = useState(initialValues?.notes || "");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!amount || !date) {
      return;
    }

    await onCreate({
      source,
      amount: Number(amount),
      date,
      notes: notes || undefined,
    });

    setAmount("");
    setDate("");
    setNotes("");
  }

  return (
    <form className="page-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <label style={{ color: "var(--ink)" }}>
          Amount
          <input
            style={{ color: "var(--ink)" }}
            type="number"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            min="0"
            required
            disabled={loading}
          />
        </label>
        <label style={{ color: "var(--ink)" }}>
          Source
          <input
            style={{ color: "var(--ink)" }}
            type="text"
            value={source}
            onChange={(event) => setSource(event.target.value)}
            required
            disabled={loading}
          />
        </label>
        <label style={{ color: "var(--ink)" }}>
          Date
          <input
            ref={dateInputRef}
            style={{ color: "var(--ink)" }}
            type="date"
            value={date}
            onClick={() => dateInputRef.current?.showPicker()}
            onChange={(event) => setDate(event.target.value)}
            required
            disabled={loading}
          />
        </label>
        <label style={{ color: "var(--ink)" }}>
          Notes
          <input
            style={{ color: "var(--ink)" }}
            type="text"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            disabled={loading}
          />
        </label>
      </div>
      <div className="form-actions">
        <button
          style={{ color: "var(--ink)" }}
          type="button"
          className="button secondary"
          onClick={() => !loading && onClose?.()}
          disabled={loading}
        >
          Cancel
        </button>
        <button type="submit" className="button primary" disabled={loading} aria-busy={loading}>
          {loading ? (
            <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Loader2 size={16} className="animate-spin" />
              <span>Saving...</span>
            </span>
          ) : (
            "Save income"
          )}
        </button>
      </div>
    </form>
  );
}
