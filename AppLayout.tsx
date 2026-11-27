import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Archive,
  ArrowLeftRight,
  ChartColumn,
  LayoutDashboard,
  Menu,
  Moon,
  Settings as SettingsIcon,
  Sun,
  TriangleAlert,
} from "lucide-react";
import { products } from "@/lib/inventory";
import { useSettings } from "@/lib/settings";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/produtos", label: "Produtos", icon: Archive },
  { to: "/movimentacoes", label: "Movimentações", icon: ArrowLeftRight },
  { to: "/relatorios", label: "Relatórios", icon: ChartColumn },
  { to: "/configuracoes", label: "Configurações", icon: SettingsIcon },
] as const;

export function AppLayout({ children }: { children: ReactNode }) {
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { settings, update } = useSettings();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const current =
    [...NAV].reverse().find((n) => (n.to === "/" ? pathname === "/" : pathname.startsWith(n.to)))?.label ??
    "Dashboard";
  const critical = products.filter((p) => p.qty < settings.criticalLimit).length;
  const isDark = settings.theme === "dark";

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex flex-col items-center gap-1 px-4 py-6 text-center">
        <div className="mb-2 grid size-18 place-items-center rounded-full bg-primary text-primary-foreground">
          <Archive className="size-8" />
        </div>
        <p className="font-display text-xl font-bold text-primary">Quasar Estoque</p>
        <p className="text-xs text-muted-foreground">Controle de Estoque</p>
      </div>
      <nav className="space-y-1 px-4">
        {NAV.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            onClick={() => setMobileOpen(false)}
            activeOptions={{ exact: n.to === "/" }}
            className="flex items-center gap-6 rounded px-4 py-3 text-sm transition-colors hover:bg-sidebar-accent"
            activeProps={{ className: "!bg-primary text-primary-foreground" }}
          >
            <n.icon className="size-5" />
            {n.label}
          </Link>
        ))}
      </nav>
      <p className="mt-auto px-4 py-4 text-center text-xs leading-relaxed text-muted-foreground">
        Projeto Front-end Framework
        <br />
        Desenvolvimento Web
      </p>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 bg-primary px-3 text-primary-foreground shadow-md">
        <button
          aria-label="Alternar menu"
          onClick={() => (window.innerWidth >= 1024 ? setDesktopOpen(!desktopOpen) : setMobileOpen(!mobileOpen))}
          className="rounded-full p-2 hover:bg-primary-foreground/15"
        >
          <Menu className="size-5" />
        </button>
        <Archive className="size-6 shrink-0" />
        <div className="min-w-0 leading-tight">
          <p className="truncate text-lg font-medium">Quasar Estoque</p>
          <p className="text-xs opacity-85">{current}</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {critical > 0 && (
            <Link
              to="/produtos"
              className="hidden items-center gap-1 rounded-full bg-destructive px-2.5 py-0.5 text-xs text-destructive-foreground sm:inline-flex"
            >
              <TriangleAlert className="size-3.5" /> {critical} crítico(s)
            </Link>
          )}
          <button
            aria-label="Alternar tema"
            onClick={() => update({ theme: isDark ? "light" : "dark" })}
            className="rounded-full p-2 hover:bg-primary-foreground/15"
          >
            {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>
        </div>
      </header>
      <div className="flex">
        {desktopOpen && (
          <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-64 shrink-0 border-r bg-sidebar text-sidebar-foreground lg:block">
            {sidebar}
          </aside>
        )}
        {mobileOpen && (
          <>
            <div className="fixed inset-0 top-14 z-20 bg-foreground/40 lg:hidden" onClick={() => setMobileOpen(false)} />
            <aside className="fixed left-0 top-14 z-30 h-[calc(100vh-3.5rem)] w-64 border-r bg-sidebar text-sidebar-foreground lg:hidden">
              {sidebar}
            </aside>
          </>
        )}
        <main className="min-w-0 flex-1 space-y-6 px-4 py-6 sm:px-6">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-medium text-primary">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

export const chartTooltipStyle = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  color: "var(--foreground)",
};
