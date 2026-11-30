"use client";

import {
  Briefcase,
  ExternalLink,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  PackageCheck,
  ScrollText,
  Settings,
  Tags,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { SightLineLogo } from "@/components/brand/sightline-logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { adminLogoutAction } from "@/server/actions/admin-auth";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/portfolio", label: "Portfolio", icon: FolderKanban },
  { href: "/admin/categories", label: "Categories & Tags", icon: Tags },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox },
  {
    href: "/admin/portfolio-requests",
    label: "Portfolio Requests",
    icon: PackageCheck,
  },
  { href: "/admin/ideas", label: "Ideas", icon: Lightbulb },
  { href: "/admin/applications", label: "Work With Us", icon: Briefcase },
  { href: "/admin/settings", label: "Settings", icon: Settings },
  { href: "/admin/audit-log", label: "Audit Log", icon: ScrollText },
];

export function AdminShell({
  adminEmail,
  children,
}: {
  adminEmail: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isNavActive = (item: (typeof ADMIN_NAV)[number]) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="px-2">
          <Link href="/admin" onClick={() => setSidebarOpen(false)}>
            <SightLineLogo />
          </Link>
          <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-wider text-primary">
            Admin Portal
          </p>
        </div>

        <nav aria-label="Admin navigation" className="space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary-fill text-white shadow-xs"
                    : "text-foreground-muted hover:bg-surface-muted hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-border pt-4">
        <div className="px-2">
          <p className="text-xs font-medium text-foreground-muted">Signed in</p>
          <p className="truncate text-xs font-semibold text-foreground">
            {adminEmail}
          </p>
        </div>

        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-surface-muted"
        >
          <span>View Public Site</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>

        <form action={adminLogoutAction}>
          <Button
            type="submit"
            variant="outline"
            size="sm"
            className="w-full justify-start"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </Button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-surface lg:block">
        {navContent}
      </aside>

      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 border-r border-border bg-surface">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close admin menu"
              className="absolute right-3 top-3 rounded-lg p-1.5 text-foreground-muted hover:bg-surface-muted"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            {navContent}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="rounded-lg border border-border p-1.5 text-foreground lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <span className="font-heading text-sm font-semibold text-foreground">
              SightLine Solutions Admin
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
