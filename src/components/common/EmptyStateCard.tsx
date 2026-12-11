import { EMPTY_STATE, type EmptyStateVariant } from "./EmptyStateConfig";

interface EmptyStateCardProps {
  variant: EmptyStateVariant | keyof typeof EMPTY_STATE;
  onAction?: () => void;
  showButton?: boolean;
  title?: string;
  description?: string;
  desMarginTop?: number;
}

export default function EmptyStateCard({
  variant,
  onAction,
  showButton = true,
  title,
  description,
  desMarginTop,
}: EmptyStateCardProps) {
  const config = EMPTY_STATE[variant as keyof typeof EMPTY_STATE] ?? EMPTY_STATE.budget;

  return (
    <div
      style={{
        width: "100%",
        maxWidth: 300,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
      }}
    >
      <img
        src={config.image}
        alt={config.title}
        style={{
          width: 170,
          height: 170,
          objectFit: "contain",
        }}
      />

      <h3
        style={{
          marginTop: -22,
          fontSize: 20,
          fontWeight: 700,
          color: "#1c3829",
        }}
      >
        {title || config.title}
      </h3>

      <p
        style={{
          marginTop: desMarginTop,
          maxWidth: 250,
          color: "#6b7280",
          lineHeight: 1.6,
          fontSize: 16,
        }}
      >
        {description || config.description}
      </p>

      {showButton && (
        <button
         onClick={() => onAction?.()}
          style={{
            marginTop: 24,
            padding: "12px 24px",
            borderRadius: 12,
            border: `1px solid ${config.color}`,
            color: config.color,
            background: "#fff",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          {config.action}
        </button>
      )}
    </div>
  );
}
