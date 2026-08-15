import { Link } from "react-router-dom";
import { Leaf, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import logo from "../../assets/nestledger_logo.png";

const links = [
  { href: "#features", label: "Features" },
  { href: "#dashboard", label: "Dashboard" },
  { href: "#family", label: "Family" },
  { href: "#investments", label: "Investments" },
  { href: "#advisor", label: "AI advisor" },
  { href: "#security", label: "Security" },
  { href: "#faq", label: "FAQ" },
];



export function SiteHeader() {
  const [open, setOpen] = useState(false);

  const [activeSection, setActiveSection] = useState("features");

  useEffect(() => {
    const sections = links
      .map((link) => document.querySelector(link.href))
      .filter(Boolean) as HTMLElement[];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        threshold: 0.5,
      },
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-3.5 lg:flex lg:justify-between">
        <Link to="/" className="flex min-w-0 items-center gap-2.5">
          <div
            className="sidebar-brand"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "-40px",
              marginLeft: "-25px",
              marginTop: "-30px",
            }}
          >
            <img
              src={logo}
              alt="NestLedger Logo"
              width="172px"
              height="162px"
              className="brand-logo"
            />
          </div>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`relative text-sm font-semibold transition-all duration-300 ${
                activeSection === l.href.substring(1)
                  ? "text-green-600"
                  : "text-muted-foreground hover:text-green-600"
              }`}
            >
              {l.label}

              {activeSection === l.href.substring(1) && (
                <span className="absolute -bottom-2 left-0 h-0.5 w-full rounded-full bg-green-600" />
              )}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/login"
            className="rounded-full px-4 py-2 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-secondary"
          >
            Sign In
          </Link>

          <Link
            to="/login"
            className="rounded-full gradient-leaf px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-soft transition-transform hover:scale-[1.03]"
          >
            Start Free
          </Link>
        </div>

        <button
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-background px-5 py-4 lg:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                activeSection === l.href.substring(1)
                    ? "bg-green-50 text-green-600"
                    : "text-muted-foreground hover:bg-secondary hover:text-green-600"
              }`}
              >
                {l.label}
              </a>
            ))}
            <Link
              to="/register"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-full gradient-leaf px-5 py-2.5 text-center text-sm font-semibold text-primary-foreground"
            >
              Start Free
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
