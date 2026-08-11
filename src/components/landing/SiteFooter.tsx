import { Leaf } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-sidebar py-10 text-sidebar-foreground">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl gradient-leaf">
            <Leaf className="h-4 w-4 text-primary-foreground" />
          </span>
          <span className="truncate text-sm font-bold">Nest Ledger</span>
        </div>
        <p className="shrink-0 text-xs text-sidebar-foreground/60">
          © {new Date().getFullYear()} Nest Ledger
        </p>
      </div>
    </footer>
  );
}
