import { Loader2 } from "lucide-react";

export default function Button({
  onClick,
  disabled,
  loading = false,
  text,
  style,
  loadingText,
  type = "button",
}: {
  onClick: (e: any) => void;
  disabled?: boolean;
  loading?: boolean;
  text: string;
  style?: any;
  loadingText?: string;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      className="button primary"
      onClick={onClick}
      disabled={disabled || loading}
      style={style}
      aria-busy={loading}
    >
      {loading ? (
        <span
          className="button-loading"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            minWidth: 120,
          }}
        >
          <Loader2 size={16} className="animate-spin" />
          <span>{loadingText || text}</span>
        </span>
      ) : (
        text
      )}
    </button>
  );
}