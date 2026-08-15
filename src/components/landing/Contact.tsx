import { Mail, MapPin, MessageCircle, Send } from "lucide-react";
import { useState } from "react";
import { Reveal } from "./Reveal";

export function Contact() {
  const [sent, setSent] = useState(false);

  return (
    <section id="contact" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="min-w-0">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Contact</p>
            <h2 style={{ color: "var(--text)" }} className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Start your family&apos;s nest today
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
              Tell us a little about your household and we&apos;ll set up your nest, import your
              first month, and walk you through the dashboard.
            </p>
          </Reveal>

          <div className="mt-8 space-y-4">
            {[
              { icon: Mail, t: "hello@nestledger.app", d: "We reply within one business day" },
              { icon: MessageCircle, t: "Live chat", d: "Weekdays, 9am – 7pm IST" },
              { icon: MapPin, t: "Chennai, India", d: "Remote-first team" },
            ].map(({ icon: Icon, t, d }, i) => (
              <Reveal key={t} delay={i * 70}>
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{t}</span>
                    <span className="block truncate text-xs text-muted-foreground">{d}</span>
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal delay={120} className="min-w-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
            className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block min-w-0">
                <span className="text-xs font-semibold text-secondary-foreground">Full name</span>
                <input
                  required
                  className="mt-1.5 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none transition-shadow focus:ring-2 focus:ring-ring"
                  placeholder="Swathi M"
                />
              </label>
              <label className="block min-w-0">
                <span className="text-xs font-semibold text-secondary-foreground">Email</span>
                <input
                  required
                  type="email"
                  className="mt-1.5 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none transition-shadow focus:ring-2 focus:ring-ring"
                  placeholder="you@example.com"
                />
              </label>
            </div>

            <label className="mt-4 block">
              <span className="text-xs font-semibold text-secondary-foreground">Family size</span>
              <select className="mt-1.5 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring">
                <option>2 members</option>
                <option>3 – 4 members</option>
                <option>5+ members</option>
              </select>
            </label>

            <label className="mt-4 block">
              <span className="text-xs font-semibold text-secondary-foreground">Message</span>
              <textarea
                rows={4}
                className="mt-1.5 w-full resize-none rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none transition-shadow focus:ring-2 focus:ring-ring"
                placeholder="What would you like to track first?"
              />
            </label>

            <button
              type="submit"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full gradient-leaf px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-soft transition-transform hover:scale-[1.02]"
            >
              {sent ? "Thanks — we'll be in touch" : "Request my nest"}
              <Send className="h-4 w-4" />
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
