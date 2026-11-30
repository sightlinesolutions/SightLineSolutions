import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth/guard";
import { getAdminAuditLogs } from "@/server/queries/admin";

export default async function AdminAuditLogPage(props: {
  searchParams: Promise<{ page?: string }>;
}) {
  await requireAdminPage();
  const sp = await props.searchParams;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const data = await getAdminAuditLogs(page);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Security &amp; Admin Audit Log
        </h1>
        <p className="mt-1 text-sm text-foreground-muted">
          Recorded administrative actions without storing passwords, tokens, or
          secrets.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-surface p-4">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase text-foreground-muted">
              <th className="py-2 pr-4">Timestamp</th>
              <th className="py-2 pr-4">Action</th>
              <th className="py-2 pr-4">Entity</th>
              <th className="py-2 pr-4">Actor</th>
              <th className="py-2">Metadata</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.items.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-foreground-muted">
                  No audit events logged yet.
                </td>
              </tr>
            ) : (
              data.items.map((log) => (
                <tr key={log.id}>
                  <td className="whitespace-nowrap py-2.5 pr-4 text-xs text-foreground-muted">
                    {log.createdAt.toISOString().replace("T", " ").slice(0, 19)} UTC
                  </td>
                  <td className="py-2.5 pr-4">
                    <Badge variant="secondary">{log.action}</Badge>
                  </td>
                  <td className="py-2.5 pr-4 text-foreground">
                    {log.entityType}
                    {log.entityId ? ` (${log.entityId.slice(0, 8)}…)` : ""}
                  </td>
                  <td className="py-2.5 pr-4 text-foreground-muted">
                    {log.adminUser?.email ?? "System"}
                  </td>
                  <td className="py-2.5 text-xs text-foreground-muted">
                    {log.metadata ? JSON.stringify(log.metadata) : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data.totalPages > 1 ? (
        <div className="flex justify-center gap-2">
          {data.page > 1 ? (
            <Button asChild size="sm" variant="secondary">
              <Link href={`/admin/audit-log?page=${data.page - 1}`}>
                Previous
              </Link>
            </Button>
          ) : null}
          <span className="px-3 py-1 text-sm text-foreground-muted">
            Page {data.page} of {data.totalPages}
          </span>
          {data.page < data.totalPages ? (
            <Button asChild size="sm" variant="secondary">
              <Link href={`/admin/audit-log?page=${data.page + 1}`}>Next</Link>
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
