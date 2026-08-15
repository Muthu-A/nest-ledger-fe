import { useState } from "react";
import Button from "../../components/common/Button";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

function formatINR(value: string) {
  const num = Number(value);
  if (!value || isNaN(num) || num <= 0) return null;
  return num.toLocaleString("en-IN");
}

interface LoanFormProps {
  onSubmit: (data: {
    type: "lent" | "borrowed";
    personName: string;
    amount: string;
    dueDate: string;
    notes: string;
  }) => void;
  onClose: () => void;
  loading: boolean;
}

export default function LoanForm({
  onSubmit,
  onClose,
  loading,
}: LoanFormProps) {
  const [type, setType] = useState<"lent" | "borrowed">("lent");
  const [personName, setPersonName] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const formattedAmount = formatINR(amount);

  function handleSubmit() {
    setError(null);

    if (!personName.trim()) {
      setError("Please enter person name");
      return;
    }

    if (!amount || Number(amount) <= 0) {
      setError("Please enter a valid amount");
      return;
    }

    onSubmit({
      type,
      personName: personName.trim(),
      amount,
      dueDate: dueDate ? dueDate.toISOString().slice(0, 10) : "",
      notes,
    });
  }

  return (
    <div className="form-container">
      {error && (
        <div
          style={{
            padding: "12px 16px",
            borderRadius: 8,
            background: "#fef2f2",
            color: "#b91c1c",
            marginBottom: "16px",
            fontSize: "14px",
          }}
        >
          {error}
        </div>
      )}

      {/* Loan Type Toggle */}
      <div style={{ marginBottom: "20px" }}>
        <label
          style={{
            display: "block",
            marginBottom: "8px",
            color: "var(--ink)",
            fontWeight: "600",
          }}
        >
          Loan Type
        </label>
        <div style={{ display: "flex", gap: "12px" }}>
          <button
            type="button"
            onClick={() => setType("lent")}
            style={{
              flex: 1,
              padding: "12px",
              border:
                type === "lent"
                  ? "2px solid #059669"
                  : "1px solid var(--border)",
              borderRadius: "8px",
              backgroundColor: type === "lent" ? "#ecfdf5" : "white",
              color: type === "lent" ? "#059669" : "var(--ink)",
              fontWeight: type === "lent" ? "600" : "500",
              cursor: "pointer",
            }}
          >
            Lent (You gave)
          </button>
          <button
            type="button"
            onClick={() => setType("borrowed")}
            style={{
              flex: 1,
              padding: "12px",
              border:
                type === "borrowed"
                  ? "2px solid #0284c7"
                  : "1px solid var(--border)",
              borderRadius: "8px",
              backgroundColor: type === "borrowed" ? "#f0f9ff" : "white",
              color: type === "borrowed" ? "#0284c7" : "var(--ink)",
              fontWeight: type === "borrowed" ? "600" : "500",
              cursor: "pointer",
            }}
          >
            Borrowed (You received)
          </button>
        </div>
      </div>

      {/* Person Name */}
      <div style={{ marginBottom: "20px" }}>
        <label
          style={{
            display: "block",
            marginBottom: "8px",
            color: "var(--ink)",
            fontWeight: "600",
          }}
        >
          Person Name
        </label>
        <input
          type="text"
          value={personName}
          onChange={(e) => setPersonName(e.target.value)}
          placeholder="Enter person name"
          style={{
            width: "100%",
            padding: "12px",
            border: "1px solid var(--border)",
            borderRadius: "8px",
            fontSize: "14px",
            color: "var(--ink)",
            boxSizing: "border-box",
          }}
        />
      </div>

      {/* Amount */}
      <div style={{ marginBottom: "8px" }}>
        <label
          style={{
            display: "block",
            marginBottom: "8px",
            color: "var(--ink)",
            fontWeight: "600",
          }}
        >
          Amount (₹)
        </label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Enter amount"
          min="0"
          step="0.01"
          style={{
            width: "100%",
            padding: "12px",
            border: "1px solid var(--border)",
            borderRadius: "8px",
            fontSize: "14px",
            color: "var(--ink)",
            boxSizing: "border-box",
          }}
        />
      </div>

      {/* Dynamic balance-impact note — only shows once a valid amount is entered,
          and reflects whichever type is currently selected */}
      {formattedAmount && (
        <div
          style={{
            marginBottom: "20px",
            padding: "10px 12px",
            borderRadius: "8px",
            fontSize: "13px",
            lineHeight: 1.4,
            backgroundColor: type === "lent" ? "#ecfdf5" : "#f0f9ff",
            color: type === "lent" ? "#047857" : "#0369a1",
          }}
        >
          {type === "lent"
            ? `This will reduce your Total Balance by ₹${formattedAmount} until repaid.`
            : `This will increase your Total Balance by ₹${formattedAmount} until you repay it.`}
        </div>
      )}

      {/* Due Date */}
      <div style={{ marginBottom: "20px" }}>
        <label
          style={{
            display: "block",
            marginBottom: "8px",
            color: "var(--ink)",
            fontWeight: "600",
          }}
        >
          Due Date (Optional)
        </label>
        <div
          style={{
            padding: "12px",
            border: "1px solid var(--border)",
            borderRadius: "8px",
            backgroundColor: "white",
          }}
        >
          <DatePicker
            selected={dueDate}
            onChange={(date) => setDueDate(date)}
            placeholderText="Select due date"
            minDate={new Date()}
            dateFormat="MMM dd, yyyy"
            calendarClassName="custom-datepicker"
          />
        </div>
      </div>

      {/* Notes */}
      <div style={{ marginBottom: "24px" }}>
        <label
          style={{
            display: "block",
            marginBottom: "8px",
            color: "var(--ink)",
            fontWeight: "600",
          }}
        >
          Notes (Optional)
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add any notes about this loan"
          style={{
            width: "100%",
            padding: "12px",
            border: "1px solid var(--border)",
            borderRadius: "8px",
            fontSize: "14px",
            color: "var(--ink)",
            fontFamily: "inherit",
            minHeight: "80px",
            resize: "vertical",
            boxSizing: "border-box",
          }}
        />
      </div>

      {/* Form Actions */}
     <div className="form-actions">
         <button
          style={{ color: "var(--ink)" }}
          type="button"
          className="button secondary"
          onClick={onClose}
        >
          Cancel
        </button>
        <Button
          text={loading ? "Creating..." : "Create Loan"}
          onClick={handleSubmit}
          loading={loading}
        />
       
      </div>
    </div>
  );
}
