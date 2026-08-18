import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  HandCoins,
  Receipt,
  PieChart,
  GoalIcon,
  FileText,
  PiggyBank,
  LogOut,
  Sparkles,
  Users,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import logo from "../../assets/nestledger_logo.png";
import useAuth from "../../hooks/useAuth";

const navItems = [
  { key: "navigation.dashboard", to: "/dashboard", icon: LayoutDashboard },
  { key: "navigation.income", to: "/income", icon: HandCoins },
  { key: "navigation.investments", to: "/investments", icon: PiggyBank },
  { key: "navigation.expensesLoans", to: "/expenses", icon: Receipt },
  { key: "navigation.goals", to: "/goals", icon: GoalIcon },
  { key: "navigation.bills", to: "/bills", icon: FileText },
  { key: "navigation.budget", to: "/budget", icon: PieChart },
  { key: "navigation.aiInsights", to: "/ai-insights", icon: Sparkles },
  { key: "navigation.reports", to: "/reports", icon: PieChart },
  { key: "navigation.family", to: "/family", icon: Receipt },
];

const adminNavItems = [
  { key: "navigation.dashboard", to: "/admin", icon: LayoutDashboard },
  { key: "navigation.usersManagement", to: "/admin/users", icon: Users },
];

interface SidebarProps {
  isMobile?: boolean;
}

export default function Sidebar({ isMobile = false }: SidebarProps) {
  const auth = useAuth();
  const { t } = useTranslation();

  if (isMobile) {
    return null;
  }

  const itemsToRender = auth.isAdmin ? adminNavItems : navItems;
  return (
    <aside className="sidebar">
      <div
        className="sidebar-brand"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          marginTop:'-40px',
          marginLeft:'-25px'
        }}
      >
        <img
          src={logo}
          alt="NestLedger Logo"
          width="272px"
          height="162px"
          className="brand-logo"
        />
      </div>

      <nav style={{marginTop:'-50px'}}>
        {itemsToRender.map((item) => {
          const Icon = item.icon;

          if (item.to === "/ai-insights") {
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive ? "ai-sidebar-card active" : "ai-sidebar-card"
                }
              >
                <div className="ai-icon-wrapper">
                  <Sparkles size={22} />
                </div>

                <div className="ai-text">
                  <strong>{t("navigation.aiInsights")}</strong>
                  <small>{t("navigation.personalAdvisor")}</small>
                </div>

                <span className="ai-badge">{t("navigation.newBadge")}</span>
              </NavLink>
            );
          }

          return (
            <NavLink
              key={item.to}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
              to={item.to}
            >
              <Icon className="nav-icon" />
              <span>{t(item.key)}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* <div className="sidebar-bottom">
  <div className="sidebar-investment-card">
    <div className="investment-card-icon">
      <TrendingUp size={28} />
    </div>

    <h4>Grow Your Future</h4>

    <p>
      Invest consistently and build long-term wealth with smart financial
      planning.
    </p>

    <button className="investment-card-btn">
      Explore Investments
      <ArrowRight size={16} />
    </button>
  </div>

</div> */}

      <button
        aria-label="Logout"
        onClick={() => auth.logout()}
        style={{
          position: "absolute",
          bottom: 16,
          left: 16,
          right: 16,
          background: "transparent",
          border: "none",
          color: "#dc2626",
          display: "flex",
          alignItems: "center",
          gap: 8,
          cursor: "pointer",
          fontWeight: 600,
          justifyContent: "flex-start",
          padding: 0,
        }}
      >
        <LogOut />
        <span>{t("navigation.logout")}</span>
      </button>
    </aside>
  );
}
