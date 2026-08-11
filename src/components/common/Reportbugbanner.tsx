import { useState, useRef, useEffect } from "react";
import { Bug, MessageSquare, X } from "lucide-react";
import { apiPost } from "../../services/api";

const TABS = {
  bug: {
    label: "Report a bug",
    heading: "Found something off?",
    subheading: "Tell us what happened, we'll squash it fast.",
    placeholder: "Describe the bug you ran into",
    icon: Bug,
  },
  feedback: {
    label: "Share feedback",
    heading: "Got an idea or suggestion?",
    subheading: "We'd love to hear how we can make this better.",
    placeholder: "Share your thoughts or suggestion",
    icon: MessageSquare,
  },
};

export default function ReportBugBanner() {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("bug");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [description, setDescription] = useState("");
  const panelRef = useRef(null);

  const current = TABS[activeTab];

  useEffect(() => {
    function handleClickOutside(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  function switchTab(tab) {
    setActiveTab(tab);
    setDescription("");
    setError("");
  }

  async function handleSubmit() {
    setSubmitted(true);
    setSubmitting(true);
    setError("");
    const trimmedDescription = description.trim();
    if (!trimmedDescription) return;

    try {
      const response = await apiPost("/bug-reports", {
        description: trimmedDescription,
        type: activeTab,
      });

      if (response) {
        setOpen(false);
        setSubmitting(false);
        setSubmitted(false);
        setDescription("");
      }
    } catch (error) {
      console.error("Failed to submit bug report", error);
    }
  }

  return (
    <div className="relative inline-block" ref={panelRef}>
      {/* Trigger pill */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-sm font-medium text-red-700 hover:bg-red-100 transition-colors"
      >
        <Bug size={16} className="shrink-0" />
        Help &amp; Feedback
      </button>

      {/* Expanded panel */}
      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-xl border border-neutral-200 bg-white shadow-lg overflow-hidden z-50">
          {submitted ? (
            <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-medium">
                ✓
              </div>
              <p className="text-sm font-medium text-neutral-900">
                {activeTab === "bug" ? "Report sent" : "Feedback sent"}
              </p>
              <p className="text-xs text-neutral-500">
                Thanks, we'll take a look shortly.
              </p>
            </div>
          ) : (
            <>
              {/* Tabs */}
              <div className="flex border-b border-neutral-200">
                {Object.entries(TABS).map(([key, tab]) => {
                  const Icon = tab.icon;
                  const isActive = key === activeTab;
                  return (
                    <button
                      key={key}
                      onClick={() => switchTab(key)}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors ${
                        isActive
                          ? key === "bug"
                            ? "text-red-700 border-b-2 border-red-500 bg-red-50/50"
                            : "text-green-800 border-b-2 border-green-700 bg-green-50/50"
                          : "text-neutral-400 hover:text-neutral-600"
                      }`}
                    >
                      <Icon size={14} />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div
                className={`relative px-5 py-5 flex items-center justify-center ${
                  activeTab === "bug" ? "bg-red-50" : "bg-green-50"
                }`}
              >
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="absolute top-2 right-2 text-neutral-400 hover:text-neutral-600"
                >
                  <X size={16} />
                </button>
                {activeTab === "bug" ? (
                  <BugIllustration />
                ) : (
                  <FeedbackIllustration />
                )}
              </div>

              <div className="px-5 py-4">
                <p className="text-sm font-medium text-neutral-900 mb-1">
                  {current.heading}
                </p>
                <p className="text-xs text-neutral-500 mb-3">
                  {current.subheading}
                </p>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={current.placeholder}
                  rows={4}
                  maxLength={1000}
                  className="w-full resize-none rounded-md border border-neutral-200 px-3 py-2 text-sm mb-2 outline-none focus:ring-2 focus:ring-red-200 focus:border-red-300"
                />

                {error && <p className="text-xs text-red-600 mb-2">{error}</p>}

                <button
                  onClick={handleSubmit}
                  disabled={!description.trim() || submitting}
                  className={`w-full rounded-md text-white text-sm font-medium py-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                    activeTab === "bug"
                      ? "bg-red-700 hover:bg-red-800"
                      : "bg-green-900 hover:bg-green-950"
                  }`}
                >
                  {submitting
                    ? "Sending..."
                    : activeTab === "bug"
                      ? "Send report"
                      : "Send feedback"}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function BugIllustration() {
  return (
    <svg
      width="120"
      height="90"
      viewBox="0 0 120 90"
      role="img"
      aria-label="Bug illustration"
    >
      <ellipse cx="60" cy="52" rx="26" ry="22" fill="#F09595" />
      <circle cx="60" cy="26" r="12" fill="#E24B4A" />
      <circle cx="55" cy="24" r="2.2" fill="#501313" />
      <circle cx="65" cy="24" r="2.2" fill="#501313" />
      <line
        x1="52"
        y1="14"
        x2="46"
        y2="6"
        stroke="#A32D2D"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <line
        x1="68"
        y1="14"
        x2="74"
        y2="6"
        stroke="#A32D2D"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <line
        x1="34"
        y1="44"
        x2="20"
        y2="38"
        stroke="#A32D2D"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="32"
        y1="54"
        x2="16"
        y2="54"
        stroke="#A32D2D"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="34"
        y1="64"
        x2="20"
        y2="70"
        stroke="#A32D2D"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="86"
        y1="44"
        x2="100"
        y2="38"
        stroke="#A32D2D"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="88"
        y1="54"
        x2="104"
        y2="54"
        stroke="#A32D2D"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="86"
        y1="64"
        x2="100"
        y2="70"
        stroke="#A32D2D"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FeedbackIllustration() {
  return (
    <svg
      width="120"
      height="90"
      viewBox="0 0 120 90"
      role="img"
      aria-label="Feedback illustration"
    >
      <rect x="20" y="16" width="80" height="48" rx="12" fill="#86C79A" />
      <polygon points="42,64 42,80 58,64" fill="#86C79A" />
      <circle cx="45" cy="40" r="4" fill="#1B4332" />
      <circle cx="60" cy="40" r="4" fill="#1B4332" />
      <circle cx="75" cy="40" r="4" fill="#1B4332" />
    </svg>
  );
}
