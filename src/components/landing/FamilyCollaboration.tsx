import { UserPlus, ShieldCheck, Activity, RefreshCw } from "lucide-react";
import { Reveal } from "./Reveal";

const members = [
  { initial: "S", name: "Swathi", email: "swathi@nestledger.app", role: "Family admin", joined: "30 Jun" },
  { initial: "M", name: "Muthu A", email: "muthu@nestledger.app", role: "Member", joined: "17 Jun" },
];

const activity = [
  ["Swathi logged Groceries ₹1,240", "2 min ago"],
  ["Electricity bill marked paid", "1 hr ago"],
  ["Ravi viewed the September report", "Today"],
];


export function FamilyCollaboration() {
  return (
    <section id="family" className="scroll-mt-24 border-y border-border bg-secondary/40 py-24">
      <div className="mx-auto grid max-w-6xl items-start gap-12 px-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Reveal className="min-w-0">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
              <h3 className="truncate text-base font-bold">Members (3)</h3>
              <span className="shrink-0 rounded-full gradient-leaf px-3 py-1.5 text-xs font-semibold text-primary-foreground">
                Invite member
              </span>
            </div>

            <ul className="mt-5 divide-y divide-border">
              {members.map((m) => (
                <li
                  key={m.email}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full gradient-leaf text-xs font-bold text-primary-foreground">
                      {m.initial}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{m.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{m.email}</p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-semibold text-secondary-foreground">{m.role}</p>
                    <p className="text-[11px] text-muted-foreground">Joined {m.joined}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <div className="min-w-0">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Family collaboration
            </p>
            <h2 style={{ color: "var(--text)" }} className="mt-3 text-3xl font-extrabold sm:text-4xl">Stronger together</h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Create a private space for your household and invite your spouse, parents or teenage
              children with a secure code. Everyone sees the shared picture — nobody sees more than
              their role allows.
            </p>
          </Reveal>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              { icon: UserPlus, t: "Secure invite codes", d: "Join a nest in seconds, no setup calls." },
              {
                icon: ShieldCheck,
                t: "Admin, member, viewer",
                d: "Full control, everyday logging, or read-only access.",
              },
              {
                icon: RefreshCw,
                t: "Instant real-time sync",
                d: "A grocery run logged here appears everywhere at once.",
              },
              {
                icon: Activity,
                t: "Transparent activity feed",
                d: "A live timeline of who added what, and when.",
              },
            ].map(({ icon: Icon, t, d }, i) => (
              <Reveal key={t} delay={i * 70}>
                <div className="rounded-2xl border border-border bg-card p-4">
                  <Icon className="h-5 w-5 text-primary" />
                  <p className="mt-3 text-sm font-bold">{t}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{d}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={200}>
            <div className="mt-6 rounded-2xl border border-border bg-card p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-primary">
                Recent activity
              </p>
              <ul className="mt-3 space-y-2.5">
                {activity.map(([text, when]) => (
                  <li
                    key={text}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-xs"
                  >
                    <span className="truncate text-secondary-foreground">{text}</span>
                    <span className="shrink-0 text-muted-foreground">{when}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

        </div>
      </div>
    </section>
  );
}
