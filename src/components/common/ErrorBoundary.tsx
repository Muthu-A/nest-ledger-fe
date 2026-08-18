import React from "react";
import {
  AlertTriangle,
  RefreshCw,
  Home,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

interface ErrorBoundaryProps {
  children: React.ReactNode;
  pageName?: string;
  compact?: boolean;
  onReset?: () => void;
  onBackToDashboard?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);

    this.state = {
      hasError: false,
      error: null,
    };

    this.reset = this.reset.bind(this);
    this.handleBack = this.handleBack.bind(this);
  }

  static getDerivedStateFromError(error: Error) {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    try {
      if (
        import.meta.env &&
        (import.meta as any).env &&
        (import.meta as any).env.DEV
      ) {
        console.error("ErrorBoundary caught an error:", error);
        console.error(errorInfo);
      }
    } catch {
      // Ignore logging errors
    }

    // Future:
    // Sentry.captureException(error);
  }

  reset() {
    this.setState({
      hasError: false,
      error: null,
    });

    if (this.props.onReset) {
      try {
        this.props.onReset();
      } catch {
        // Ignore reset callback errors
      }
    }
  }

  handleBack() {
    if (this.props.onBackToDashboard) {
      this.props.onBackToDashboard();
    }
  }

  render() {
    const { compact = false, pageName } = this.props;

    if (!this.state.hasError) {
      return this.props.children as React.ReactElement;
    }

    const displayPage = pageName || "this page";

    /* ============================================================
       COMPACT ERROR STATE
    ============================================================ */

    if (compact) {
      return (
        <div
          role="alert"
          style={{
            width: "100%",
            padding: "18px",
            borderRadius: "16px",
            border: "1px solid rgba(15, 23, 42, 0.08)",
            boxShadow: "0 4px 18px rgba(15, 23, 42, 0.05)",
            display: "flex",
            alignItems: "center",
            gap: "14px",
          }}
        >
          {/* Icon */}
          <div
            style={{
              width: "42px",
              height: "42px",
              minWidth: "42px",
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#16a34a",
            }}
          >
            <AlertTriangle size={21} />
          </div>

          {/* Content */}
          <div
            style={{
              flex: 1,
              minWidth: 0,
            }}
          >
            <div
              style={{
                fontSize: "14px",
                fontWeight: 700,
                color: "#17201a",
                marginBottom: "3px",
              }}
            >
              Unable to load
            </div>

            <div
              style={{
                fontSize: "13px",
                color: "#6b7280",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {displayPage}
            </div>
          </div>

          {/* Retry */}
          <button
            type="button"
            onClick={this.reset}
            aria-label={`Retry loading ${displayPage}`}
            title="Try again"
            style={{
              width: "38px",
              height: "38px",
              minWidth: "38px",
              borderRadius: "10px",
              border: "1px solid #dcfce7",
              background: "#f0fdf4",
              color: "#16a34a",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <RefreshCw size={17} />
          </button>
        </div>
      );
    }

    /* ============================================================
       FULL PAGE ERROR STATE
    ============================================================ */

    return (
      <div
        role="alert"
        style={{
          minHeight: "calc(100vh - 80px)",
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px 24px",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "620px",
            textAlign: "center",
          }}
        >
          {/* Decorative icon area */}
          <div
            style={{
              width: "110px",
              height: "110px",
              margin: "0 auto 26px",
              borderRadius: "32px",
              background:
                "linear-gradient(145deg, #ecfdf5 0%, #f0fdf4 100%)",
              border: "1px solid #dcfce7",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              boxShadow: "0 14px 35px rgba(22, 163, 74, 0.08)",
            }}
          >
            {/* Inner circle */}
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "22px",
                background: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#16a34a",
                boxShadow: "0 6px 20px rgba(15, 23, 42, 0.06)",
              }}
            >
              <AlertTriangle size={31} strokeWidth={1.8} color="red"/>
            </div>

            {/* Small status dot */}
            <span
              style={{
                position: "absolute",
                right: "10px",
                bottom: "10px",
                width: "17px",
                height: "17px",
                borderRadius: "50%",
                background: "#ffffff",
                border: "4px solid #f0fdf4",
                boxSizing: "border-box",
              }}
            />
          </div>

          {/* Small eyebrow */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "6px 11px",
              borderRadius: "999px",
              background: "#f0fdf4",
              color: "red",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.7px",
              textTransform: "uppercase",
              marginBottom: "14px",
            }}
          >
            <span
              style={{
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                background: "#22c55e",
              }}
            />

            Page temporarily unavailable
          </div>

          {/* Heading */}
          <h2
            style={{
              margin: "0",
              fontSize: "clamp(28px, 4vw, 38px)",
              lineHeight: 1.15,
              letterSpacing: "-0.8px",
              fontWeight: 800,
              color: "#17201a",
            }}
          >
            Something went wrong.
          </h2>

          {/* Description */}
          <p
            style={{
              margin: "14px auto 0",
              maxWidth: "500px",
              fontSize: "15px",
              lineHeight: 1.7,
              color: "#6b7280",
            }}
          >
            We couldn't load{" "}
            <strong
              style={{
                color: "#374151",
                fontWeight: 700,
              }}
            >
              {displayPage}
            </strong>{" "}
            right now. Your financial data is safe. Please try again or
            continue to your dashboard.
          </p>

          {/* Action buttons */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "12px",
              flexWrap: "wrap",
              marginTop: "28px",
            }}
          >
            {/* Try again */}
            <button
              type="button"
              onClick={this.reset}
              aria-label="Try again"
              style={{
                minHeight: "46px",
                padding: "0 20px",
                borderRadius: "12px",
                border: "none",
                background: "#16a34a",
                color: "#ffffff",
                fontSize: "14px",
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                cursor: "pointer",
                boxShadow: "0 7px 18px rgba(22, 163, 74, 0.2)",
              }}
            >
              <RefreshCw size={17} />
              Try again
            </button>

            {/* Dashboard */}
            <button
              type="button"
              onClick={this.props.onBackToDashboard ?? this.handleBack}
              aria-label="Back to dashboard"
              style={{
                minHeight: "46px",
                padding: "0 20px",
                borderRadius: "12px",
                border: "1px solid #e5e7eb",
                background: "#ffffff",
                color: "#374151",
                fontSize: "14px",
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                cursor: "pointer",
              }}
            >
              <Home size={17} />
              Dashboard
              <ArrowRight size={15} />
            </button>
          </div>

          {/* Security reassurance */}
          <div
            style={{
              margin: "32px auto 0",
              maxWidth: "410px",
              padding: "13px 16px",
              borderRadius: "12px",
              background: "rgba(240, 253, 244, 0.7)",
              border: "1px solid #dcfce7",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
            }}
          >
            <ShieldCheck
              size={17}
              color="#16a34a"
              strokeWidth={2}
            />

            <span
              style={{
                fontSize: "12px",
                color: "#4b5563",
                lineHeight: 1.4,
              }}
            >
              Your financial information remains safe and secure.
            </span>
          </div>

          {/* Error reference - only useful during development */}
          {/* {import.meta.env?.DEV && (
            <details
              style={{
                marginTop: "24px",
                textAlign: "left",
                fontSize: "12px",
                color: "#9ca3af",
              }}
            >
              <summary
                style={{
                  cursor: "pointer",
                  userSelect: "none",
                }}
              >
                Developer error details
              </summary>

              <pre
                style={{
                  marginTop: "10px",
                  padding: "12px",
                  borderRadius: "10px",
                  background: "#f9fafb",
                  border: "1px solid #e5e7eb",
                  overflow: "auto",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                }}
              >
                {this.state.error?.message || "Unknown error"}
              </pre>
            </details>
          )} */}
        </div>
      </div>
    );
  }
}

/* ================================================================
   ROUTE ERROR BOUNDARY
================================================================ */

export function RouteErrorBoundary({
  children,
  pageName,
  compact,
}: {
  children: React.ReactNode;
  pageName?: string;
  compact?: boolean;
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = () => {
    navigate("/dashboard");
  };

  return (
    <ErrorBoundary
      key={location.pathname}
      pageName={pageName}
      compact={compact}
      onBackToDashboard={handleBack}
    >
      {children}
    </ErrorBoundary>
  );
}

/* ================================================================
   COMPACT ERROR BOUNDARY
================================================================ */

export function CompactErrorBoundary({
  children,
  pageName,
}: {
  children: React.ReactNode;
  pageName?: string;
}) {
  const location = useLocation();

  return (
    <ErrorBoundary
      key={location.pathname + (pageName ?? "")}
      pageName={pageName}
      compact
    >
      {children}
    </ErrorBoundary>
  );
}

export default ErrorBoundary;