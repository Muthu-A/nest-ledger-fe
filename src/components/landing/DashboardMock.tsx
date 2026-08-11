import {
  LayoutDashboard,
  TrendingUp,
  Wallet,
  Target,
  Bell,
  PieChart,
  FileBarChart,
  Users,
  Leaf,
} from "lucide-react";

const nav = [
  { icon: LayoutDashboard, label: "Dashboard" },
  { icon: TrendingUp, label: "Income", active: true },
  { icon: PieChart, label: "Investments" },
  { icon: Wallet, label: "Expenses" },
  { icon: Target, label: "Goals" },
  { icon: Bell, label: "Bills" },
  { icon: FileBarChart, label: "Reports" },
  { icon: Users, label: "Family" },
];

const bars = [18, 26, 34, 22, 62, 96, 74, 30, 44, 52];

export function DashboardMock() {
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-lift">
      <div className="flex">
        {/* sidebar */}
        <aside className="hidden w-40 shrink-0 flex-col gap-1 bg-sidebar p-3 sm:flex">
          <div className="mb-3 flex items-center gap-2 px-1.5 py-1">
            <span className="grid h-6 w-6 place-items-center rounded-lg gradient-leaf">
              <Leaf className="h-3 w-3 text-primary-foreground" />
            </span>
            <span className="text-[11px] font-bold text-sidebar-foreground">Nest Ledger</span>
          </div>
          {nav.map(({ icon: Icon, label, active }) => (
            <div
              key={label}
              className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-[10.5px] font-medium ${
                active
                  ? "bg-sidebar-primary/20 text-sidebar-primary-foreground"
                  : "text-sidebar-foreground/65"
              }`}
            >
              <Icon className="h-3 w-3 shrink-0" />
              <span className="truncate">{label}</span>
            </div>
          ))}
        </aside>

        {/* content */}
        <div className="min-w-0 flex-1 bg-background p-4">
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            {[
              ["Total income", "₹150,000", "chart-1"],
              ["Avg income", "₹37,500", "chart-2"],
              ["Highest", "₹200,002", "chart-4"],
              ["Sources", "4", "chart-3"],
            ].map(([label, value, tone]) => (
              <div
                key={label}
                className="overflow-hidden rounded-xl border border-border bg-card p-2.5"
              >
                <div
                  className="mb-2 h-0.5 w-full rounded-full"
                  style={{ background: `var(--color-${tone})` }}
                />
                <p className="truncate text-[9px] uppercase tracking-wide text-muted-foreground">
                  {label}
                </p>
                <p className="mt-0.5 truncate text-sm font-extrabold text-secondary-foreground">
                  {value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <div className="rounded-xl border border-border bg-card p-3">
              <p className="text-[11px] font-bold text-secondary-foreground">Income breakdown</p>
              <div className="mt-3 flex h-28 items-end gap-1.5">
                {bars.map((h, i) => (
                  <div
                    key={i}
                    className="grow-bar flex-1 rounded-t-sm gradient-leaf"
                    style={{ height: `${h}%`, animationDelay: `${i * 70}ms` }}
                  />
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-3">
              <p className="text-[11px] font-bold text-secondary-foreground">By source</p>
              <div className="mt-3 grid place-items-center">
                <div
                  className="grid h-24 w-24 place-items-center rounded-full"
                  style={{
                    background:
                      "conic-gradient(var(--leaf) 0 62%, var(--amber-soft) 62% 84%, var(--rose-soft) 84% 100%)",
                  }}
                >
                  <div className="grid h-16 w-16 place-items-center rounded-full bg-card">
                    <span className="text-[9px] text-muted-foreground">Total</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
