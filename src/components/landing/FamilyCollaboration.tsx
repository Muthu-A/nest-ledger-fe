import { UserPlus, ShieldCheck, Activity, Sprout } from "lucide-react";
import { Reveal } from "./Reveal";

const members = [
  { initial: "M", name: "Muthu A", email: "muthu@nestledger.app", role: "Owner", joined: "17 Jun" },
  { initial: "S", name: "Swathi", email: "swathi@nestledger.app", role: "Member", joined: "30 Jun" },
  // { initial: "S", name: "Shanthi", email: "shanthi@nestledger.app", role: "Member", joined: "12 Jul" },
  // { initial: "A", name: "Anuradha", email: "anuradha@nestledger.app", role: "Member", joined: "12 Jul" },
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
            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl" style={{ color: "var(--text)" }}>Stronger together</h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Invite your family with a code, assign roles, and build better money habits as one
              team. Everyone sees the shared picture — nobody sees more than they should.
            </p>
          </Reveal>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              { icon: UserPlus, t: "Invite by code", d: "Join a nest in seconds, no setup calls." },
              { icon: ShieldCheck, t: "Role controls", d: "Owner and member permissions built in." },
              { icon: Activity, t: "Recent activity", d: "See who added what, and when." },
              { icon: Sprout, t: "Shared habits", d: "Goals that the whole family pushes on." },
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
        </div>
      </div>
    </section>
  );
}
