import { Menu, Globe } from "lucide-react";
import { useEffect, useState } from 'react';
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import useAuth from "../../hooks/useAuth";
import ReportBugBanner from "./Reportbugbanner";

export default function Header({ onMenuClick }: any) {
  const auth = useAuth();
  const { t, i18n } = useTranslation();

  const [language, setLanguage] = useState<string>(() => {
    try {
      if (typeof window === 'undefined') return 'en'
      return localStorage.getItem('i18nextLng') || (i18n && i18n.language) || 'en'
    } catch {
      return (i18n && i18n.language) || 'en'
    }
  })

  useEffect(() => {
    try {
      const stored = localStorage.getItem('i18nextLng')
      const initial = stored || (i18n && i18n.language) || 'en'
      setLanguage(initial)
      if (i18n && initial) i18n.changeLanguage(initial)
    } catch (e) {
      // ignore
    }
  }, [i18n])

  const handleLanguageChange = (lang: string) => {
    try {
      setLanguage(lang)
      localStorage.setItem('i18nextLng', lang)
      if (i18n) i18n.changeLanguage(lang)
    } catch (e) {
      // ignore
    }
  }

  return (
    <>
      <header className="app-header">
        <div className="header-left">
          <button
            className="menu-btn"
            onClick={onMenuClick}
            aria-label={t("header.openMenu")}
          >
            <Menu size={24} />
          </button>

          <Link
            to="/dashboard"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              textDecoration: "none",
            }}
          >
            <span
              style={{
                fontSize: "1.1rem",
                fontWeight: "800",
                color: "#4ade80",
                letterSpacing: "-1px",
                fontFamily: "monospace",
              }}
            >
              [NL]
            </span>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "1px",
              }}
            >
              <span
                style={{
                  fontSize: "1.2rem",
                  fontWeight: "800",
                  color: "#1c3829",
                  letterSpacing: "-0.5px",
                  lineHeight: 1.1,
                }}
              >
                Nest<span style={{ color: "#16a34a" }}>Ledger</span>
              </span>

              <span
                className="header-subtitle"
                style={{
                  fontSize: "0.62rem",
                  fontWeight: "600",
                  color: "#16a34a",
                  letterSpacing: "2.8px",
                  textTransform: "uppercase",
                }}
              >
                {t("header.familyFinanceSystem")}
              </span>
            </div>
          </Link>
        </div>

        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          {!auth.isAdmin && <ReportBugBanner />}

          {/* Language selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Globe size={16} />
            <select
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value)}
              style={{ padding: '6px 8px', borderRadius: 6, border: '1px solid #e5e7eb' }}
              aria-label={t('common.language') || 'Language'}
            >
              <option value="en">English</option>
              <option value="ta">தமிழ்</option>
              <option value="te">తెలుగు</option>
            </select>
          </div>

          {auth.user && (
            <button
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                background: "transparent",
                border: "none",
                padding: 0,
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  color: "#4ade80",
                  borderRadius: 18,
                  background: "#eee",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                }}
              >
                {auth.user.name?.charAt(0).toUpperCase()}
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  maxWidth: 180,
                }}
                className="header-user-meta"
              >
                <div style={{ fontWeight: 700, color: "#4ade80" }}>
                  {auth.user.name}
                </div>
                <div style={{ fontSize: 12, color: "#666" }}>
                  {auth.user.email}
                </div>
              </div>
            </button>
          )}
        </div>
        {/* Family management modal is rendered at layout level */}
      </header>
    </>
  );
}

// onClick={() => auth.openFamilyManagement()}
