import Link from "next/link";
import {
  InboxFilterBar,
  InboxMutationPanel,
} from "@/components/admin/inbox-controls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth/guard";
import {
  deletePortfolioRequestAction,
  updatePortfolioRequestInboxAction,
} from "@/server/actions/admin-inboxes";
import { getAdminPortfolioRequests } from "@/server/queries/admin";

const STATUSES = [
  "NEW",
  "CONTACTED",
  "IN_DISCUSSION",
  "CONVERTED",
  "CLOSED",
] as const;

export default async function AdminPortfolioRequestsPage(props: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  await requireAdminPage();
  const sp = await props.searchParams;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const data = await getAdminPortfolioRequests({
    query: sp.q,
    status: sp.status,
    page,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Portfolio Requests ({data.totalCount})
        </h1>
        <p className="mt-1 text-sm text-foreground-muted">
          Requests linked to listed portfolio projects.
        </p>
      </div>

      <InboxFilterBar
        query={sp.q}
        status={sp.status}
        statuses={STATUSES}
        exportEntity="portfolio-requests"
      />

      {data.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-foreground-muted">
          No portfolio requests match the current filter.
        </div>
      ) : (
        <div className="space-y-4">
          {data.items.map((item) => (
            <article
              key={item.id}
              className="space-y-4 rounded-2xl border border-border bg-surface p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="default">{item.referenceCode}</Badge>
                    <Badge variant="secondary">{item.status}</Badge>
                    <Badge variant="accent">
                      Prefers {item.preferredContact}
                    </Badge>
                  </div>
                  <h2 className="mt-2 font-heading text-lg font-semibold text-foreground">
                    {item.projectTitleSnapshot}
                  </h2>
                  <p className="text-xs text-foreground-muted">
                    {item.name} • {item.phone}
                    {item.email ? ` • ${item.email}` : ""}
                  </p>
                </div>
                <span className="text-xs text-foreground-muted">
                  {item.createdAt.toISOString().replace("T", " ").slice(0, 16)} UTC
                </span>
              </div>

              <div className="space-y-2 rounded-xl border border-border bg-surface-muted/40 p-3.5 text-sm">
                <p>
                  <strong>Intended Use:</strong> {item.intendedUse}
                </p>
                {item.modifications ? (
                  <p>
                    <strong>Modifications:</strong> {item.modifications}
                  </p>
                ) : null}
                {item.notes ? (
                  <p>
                    <strong>Visitor Notes:</strong> {item.notes}
                  </p>
                ) : null}
              </div>

              <InboxMutationPanel
                id={item.id}
                initialStatus={item.status}
                initialNotes={item.adminNotes}
                statuses={STATUSES}
                onSave={updatePortfolioRequestInboxAction}
                onDelete={deletePortfolioRequestAction}
              />
            </article>
          ))}
        </div>
      )}

      {data.totalPages > 1 ? (
        <div className="flex justify-center gap-2">
          {data.page > 1 ? (
            <Button asChild size="sm" variant="secondary">
              <Link href={`/admin/portfolio-requests?page=${data.page - 1}`}>
                Previous
              </Link>
            </Button>
          ) : null}
          <span className="px-3 py-1 text-sm text-foreground-muted">
            Page {data.page} of {data.totalPages}
          </span>
          {data.page < data.totalPages ? (
            <Button asChild size="sm" variant="secondary">
              <Link href={`/admin/portfolio-requests?page=${data.page + 1}`}>
                Next
              </Link>
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
