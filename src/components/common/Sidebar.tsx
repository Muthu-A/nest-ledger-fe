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
import logo from "../../assets/nestledger_logo.png";
import useAuth from "../../hooks/useAuth";

const navItems = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "Income", to: "/income", icon: HandCoins },
  { label: "Investments", to: "/investments", icon: PiggyBank },
  { label: "Expenses & Loans", to: "/expenses", icon: Receipt },
  { label: "Goals", to: "/goals", icon: GoalIcon },
  { label: "Bills & Reminders", to: "/bills", icon: FileText },
  { label: "Budget", to: "/budget", icon: PieChart },
  { label: "AI Insights", to: "/ai-insights", icon: Sparkles },
  { label: "Reports", to: "/reports", icon: PieChart },
  { label: "Family", to: "/family", icon: Receipt },
];

const adminNavItems = [
  { label: "Dashboard", to: "/admin", icon: LayoutDashboard },
  { label: "Users Management", to: "/admin/users", icon: Users },
];

interface SidebarProps {
  isMobile?: boolean;
}

export default function Sidebar({ isMobile = false }: SidebarProps) {
  const auth = useAuth();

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
                  <strong>AI Insights</strong>
                  <small>Your Personal Advisor</small>
                </div>

                <span className="ai-badge">NEW</span>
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
              <span>{item.label}</span>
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
        <span>Logout</span>
      </button>
    </aside>
  );
}
