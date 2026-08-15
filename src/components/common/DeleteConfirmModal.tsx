import { Loader2 } from "lucide-react";
import Modal from "./Modal";

const DeleteConfirmModal = ({
  title,
  description,
  onClose,
  handleSubmit,
  loading = false,
  loadingText = "Deleting...",
}: {
  title: string;
  description: string;
  onClose: () => void;
  handleSubmit: () => void;
  loading?: boolean;
  loadingText?: string;
}) => {
  return (
    <Modal title={title} onClose={onClose} modalStyle={{ width: "550px" }}>
      <div style={{ color: "var(--ink)", marginBottom: "20px" }}>
        <p>{`Are you sure you want to delete this ${description}?`}</p>
        <p
          style={{
            fontSize: "0.9rem",
            color: "var(--ink-soft)",
            marginTop: "10px",
          }}
        >
          This action cannot be undone.
        </p>
      </div>
      <div className="form-actions">
        <button
          style={{ color: "var(--ink)" }}
          className="button secondary"
          onClick={onClose}
          disabled={loading}
        >
          Cancel
        </button>
        <button
          className="button primary"
          style={{ backgroundColor: "#ef4444" }}
          onClick={handleSubmit}
          disabled={loading}
          aria-busy={loading}
        >
          {loading ? (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <Loader2 size={16} className="animate-spin" />
              <span>{loadingText}</span>
            </span>
          ) : (
            "Delete"
          )}
        </button>
      </div>
    </Modal>
  );
};
export default DeleteConfirmModal;
