import {
  Briefcase,
  FileEdit,
  FolderCheck,
  Inbox,
  Lightbulb,
  PackageCheck,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth/guard";
import { getAdminDashboardMetrics } from "@/server/queries/admin";

export default async function AdminDashboardPage() {
  await requireAdminPage();
  const metrics = await getAdminDashboardMetrics();

  const cards = [
    {
      label: "Published Projects",
      value: metrics.publishedProjects,
      href: "/admin/portfolio?status=PUBLISHED",
      icon: FolderCheck,
      tone: "text-primary",
    },
    {
      label: "Draft Projects",
      value: metrics.draftProjects,
      href: "/admin/portfolio?status=DRAFT",
      icon: FileEdit,
      tone: "text-foreground-muted",
    },
    {
      label: "New Enquiries",
      value: metrics.newEnquiries,
      href: "/admin/enquiries?status=NEW",
      icon: Inbox,
      tone: "text-accent-foreground",
    },
    {
      label: "Pending Portfolio Requests",
      value: metrics.pendingPortfolioRequests,
      href: "/admin/portfolio-requests?status=NEW",
      icon: PackageCheck,
      tone: "text-primary",
    },
    {
      label: "Unreviewed Ideas",
      value: metrics.unreviewedIdeas,
      href: "/admin/ideas?status=NEW",
      icon: Lightbulb,
      tone: "text-warning",
    },
    {
      label: "New Applications",
      value: metrics.newApplications,
      href: "/admin/applications?status=NEW",
      icon: Briefcase,
      tone: "text-success",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">
            Live database metrics only — zero synthetic counts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/admin/portfolio/new">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New Portfolio Project</span>
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/admin/settings">Site Settings</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="rounded-2xl border border-border bg-surface p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-foreground-muted">
                  {card.label}
                </p>
                <Icon className={`h-5 w-5 ${card.tone}`} aria-hidden="true" />
              </div>
              <p className="mt-3 font-heading text-3xl font-bold text-foreground">
                {card.value}
              </p>
            </Link>
          );
        })}
      </div>

      <section className="rounded-2xl border border-border bg-surface p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            Recent Admin Activity
          </h2>
          <Link
            href="/admin/audit-log"
            className="text-xs font-medium text-primary hover:underline"
          >
            View full audit log
          </Link>
        </div>

        {metrics.recentAuditLogs.length === 0 ? (
          <p className="mt-4 text-sm text-foreground-muted">
            No audit events recorded yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase text-foreground-muted">
                  <th className="py-2 pr-4">Action</th>
                  <th className="py-2 pr-4">Entity</th>
                  <th className="py-2 pr-4">Actor</th>
                  <th className="py-2">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {metrics.recentAuditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-4">
                      <Badge variant="secondary">{log.action}</Badge>
                    </td>
                    <td className="py-2.5 pr-4 text-foreground">
                      {log.entityType}
                    </td>
                    <td className="py-2.5 pr-4 text-foreground-muted">
                      {log.adminUser?.email ?? "System"}
                    </td>
                    <td className="py-2.5 text-xs text-foreground-muted">
                      {log.createdAt.toISOString().replace("T", " ").slice(0, 19)} UTC
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
