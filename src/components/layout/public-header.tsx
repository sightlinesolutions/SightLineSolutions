"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { SightLineLogo } from "@/components/brand/sightline-logo";
import { WhatsAppIcon } from "@/components/icons/brand-icons";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/request-project", label: "Request a Project" },
  { href: "/submit-idea", label: "Submit an Idea" },
  { href: "/work-with-us", label: "Work With Us" },
  { href: "/contact", label: "Contact Us" },
] as const;

function NavLinksRow({
  isActive,
}: {
  isActive: (href: string) => boolean;
}) {
  return (
    <nav
      aria-label="Primary navigation"
      className="hidden min-w-0 items-center gap-0.5 xl:flex"
    >
      {NAV_LINKS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            "shrink-0 whitespace-nowrap rounded-lg px-2 py-1.5 text-[13px] font-medium leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            isActive(item.href)
              ? "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
              : "text-foreground-muted hover:bg-surface-muted hover:text-foreground",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

function DesktopNavLinks() {
  const pathname = usePathname();
  return (
    <NavLinksRow
      isActive={(href) =>
        href === "/" ? pathname === "/" : pathname.startsWith(href)
      }
    />
  );
}

function StaticDesktopNavFallback() {
  return <NavLinksRow isActive={() => false} />;
}

function MobileNavLinks({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav aria-label="Mobile navigation" className="grid gap-1 sm:grid-cols-2">
      {NAV_LINKS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          className={cn(
            "whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
            isActive(item.href)
              ? "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
              : "text-foreground-muted hover:bg-surface-muted hover:text-foreground",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function PublicHeader({
  whatsappGroupUrl,
}: {
  whatsappGroupUrl: string | null;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          onClick={() => setMobileOpen(false)}
        >
          <SightLineLogo />
        </Link>

        <Suspense fallback={<StaticDesktopNavFallback />}>
          <DesktopNavLinks />
        </Suspense>

        <div className="flex shrink-0 items-center gap-2">
          {whatsappGroupUrl ? (
            <a
              href={whatsappGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold leading-none text-white shadow-xs transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:inline-flex"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>WhatsApp Community</span>
            </a>
          ) : (
            <Link
              href="/contact#community"
              className="hidden shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl border border-border bg-surface-muted px-3 py-2 text-xs font-medium leading-none text-foreground transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:inline-flex"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>WhatsApp Community</span>
            </Link>
          )}

          <ThemeToggle className="shrink-0 whitespace-nowrap" />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring xl:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-navigation"
          className="border-t border-border bg-surface px-4 pb-5 pt-3 xl:hidden"
        >
          <Suspense fallback={null}>
            <MobileNavLinks onNavigate={() => setMobileOpen(false)} />
          </Suspense>

          <div className="mt-3 border-t border-border pt-3">
            {whatsappGroupUrl ? (
              <a
                href={whatsappGroupUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex w-full whitespace-nowrap items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>Join WhatsApp Community</span>
              </a>
            ) : (
              <Link
                href="/contact#community"
                onClick={() => setMobileOpen(false)}
                className="flex w-full whitespace-nowrap items-center justify-center gap-2 rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-sm font-medium text-foreground"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>WhatsApp Community</span>
              </Link>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
