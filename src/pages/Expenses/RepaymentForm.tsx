import { useState } from 'react';
import Button from '../../components/common/Button';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import type { Loan } from '../../types/loan';

interface RepaymentFormProps {
  loan: Loan;
  onSubmit: (data: {
    amount: string;
    date: string;
    notes: string;
  }) => void;
  onClose: () => void;
  loading: boolean;
}

export default function RepaymentForm({ loan, onSubmit, onClose, loading }: RepaymentFormProps) {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState<Date>(new Date());
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const remainingAmount = loan.amount - loan.amountSettled;

  function handleSubmit() {
    setError(null);

    if (!amount || Number(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    if (Number(amount) > remainingAmount) {
      setError(`Amount cannot exceed remaining balance of ₹${remainingAmount.toLocaleString()}`);
      return;
    }

    onSubmit({
      amount,
      date: date.toISOString().slice(0, 10),
      notes,
    });
  }

  return (
    <div className="form-container">
      <div style={{
        padding: '12px 16px',
        borderRadius: 8,
        background: '#f0fdf4',
        color: '#166534',
        marginBottom: '16px',
        fontSize: '14px',
      }}>
        <p style={{ margin: '0 0 8px 0', fontWeight: '600' }}>
          Loan to {loan.personName}
        </p>
        <p style={{ margin: '0', fontSize: '12px' }}>
          Total: ₹{loan.amount.toLocaleString()} | Settled: ₹{loan.amountSettled.toLocaleString()} | Remaining: ₹{remainingAmount.toLocaleString()}
        </p>
      </div>

      {error && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 8,
            background: '#fef2f2',
            color: '#b91c1c',
            marginBottom: '16px',
            fontSize: '14px',
          }}
        >
          {error}
        </div>
      )}

      {/* Amount */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '8px', color: 'var(--ink)', fontWeight: '600' }}>
          Repayment Amount (₹)
        </label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder={`Up to ₹${remainingAmount.toLocaleString()}`}
          min="0"
          max={remainingAmount.toString()}
          step="0.01"
          style={{
            width: '100%',
            padding: '12px',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            fontSize: '14px',
            color: 'var(--ink)',
            boxSizing: 'border-box',
          }}
        />
        <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: '#666' }}>
          Max: ₹{remainingAmount.toLocaleString()}
        </p>
      </div>

      {/* Date */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '8px', color: 'var(--ink)', fontWeight: '600' }}>
          Repayment Date
        </label>
        <div style={{
          padding: '12px',
          border: '1px solid var(--border)',
          borderRadius: '8px',
          backgroundColor: 'white',
        }}>
          <DatePicker
            selected={date}
            onChange={(newDate) => newDate && setDate(newDate)}
            dateFormat="MMM dd, yyyy"
            calendarClassName="custom-datepicker"
          />
        </div>
      </div>

      {/* Notes */}
      <div style={{ marginBottom: '24px' }}>
        <label style={{ display: 'block', marginBottom: '8px', color: 'var(--ink)', fontWeight: '600' }}>
          Notes (Optional)
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add any notes about this repayment"
          style={{
            width: '100%',
            padding: '12px',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            fontSize: '14px',
            color: 'var(--ink)',
            fontFamily: 'inherit',
            minHeight: '60px',
            resize: 'vertical',
            boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Form Actions */}
      <div style={{ display: 'flex', gap: '12px' }}>
        <Button
          text={loading ? 'Processing...' : 'Record Repayment'}
          onClick={handleSubmit}
          loading={loading}
        />
        <button
          type="button"
          onClick={onClose}
          style={{
            flex: 1,
            padding: '12px 16px',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            backgroundColor: 'white',
            color: 'var(--ink)',
            fontWeight: '500',
            cursor: 'pointer',
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
