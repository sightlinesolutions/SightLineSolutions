import { ExternalLink, Paperclip } from "lucide-react";
import Link from "next/link";
import {
  InboxFilterBar,
  InboxMutationPanel,
} from "@/components/admin/inbox-controls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth/guard";
import {
  deleteApplicationAction,
  updateApplicationInboxAction,
} from "@/server/actions/admin-inboxes";
import { getAdminApplications } from "@/server/queries/admin";

const STATUSES = [
  "NEW",
  "REVIEWING",
  "CONTACTED",
  "ACCEPTED",
  "CLOSED",
] as const;

export default async function AdminApplicationsPage(props: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  await requireAdminPage();
  const sp = await props.searchParams;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const data = await getAdminApplications({
    query: sp.q,
    status: sp.status,
    page,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Work With Us Applications ({data.totalCount})
        </h1>
        <p className="mt-1 text-sm text-foreground-muted">
          Collaboration profiles, internship interests, mentors, and partners.
        </p>
      </div>

      <InboxFilterBar
        query={sp.q}
        status={sp.status}
        statuses={STATUSES}
        exportEntity="applications"
      />

      {data.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-foreground-muted">
          No collaboration applications match the current filter.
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
                    <Badge variant="accent">{item.interestArea}</Badge>
                  </div>
                  <h2 className="mt-2 font-heading text-lg font-semibold text-foreground">
                    {item.name}
                  </h2>
                  <p className="text-xs text-foreground-muted">
                    {item.email}
                    {item.phone ? ` • ${item.phone}` : ""}
                    {` • Availability: ${item.availability}`}
                  </p>
                </div>
                <span className="text-xs text-foreground-muted">
                  {item.createdAt.toISOString().replace("T", " ").slice(0, 16)} UTC
                </span>
              </div>

              <div className="space-y-2 rounded-xl border border-border bg-surface-muted/40 p-3.5 text-sm">
                <p>
                  <strong>Skills:</strong> {item.skills}
                </p>
                <p>
                  <strong>Message:</strong> {item.message}
                </p>
                {item.portfolioUrl ? (
                  <p>
                    <a
                      href={item.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-primary hover:underline"
                    >
                      <span>{item.portfolioUrl}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </p>
                ) : null}
              </div>

              {item.resumeKey ? (
                <div>
                  <Button asChild size="sm" variant="outline">
                    <a
                      href={`/api/uploads/private-download?type=application&id=${encodeURIComponent(item.id)}`}
                    >
                      <Paperclip className="h-4 w-4" aria-hidden="true" />
                      <span>Download Resume ({item.resumeName || "CV"})</span>
                    </a>
                  </Button>
                </div>
              ) : null}

              <InboxMutationPanel
                id={item.id}
                initialStatus={item.status}
                initialNotes={item.adminNotes}
                statuses={STATUSES}
                onSave={updateApplicationInboxAction}
                onDelete={deleteApplicationAction}
              />
            </article>
          ))}
        </div>
      )}

      {data.totalPages > 1 ? (
        <div className="flex justify-center gap-2">
          {data.page > 1 ? (
            <Button asChild size="sm" variant="secondary">
              <Link href={`/admin/applications?page=${data.page - 1}`}>
                Previous
              </Link>
            </Button>
          ) : null}
          <span className="px-3 py-1 text-sm text-foreground-muted">
            Page {data.page} of {data.totalPages}
          </span>
          {data.page < data.totalPages ? (
            <Button asChild size="sm" variant="secondary">
              <Link href={`/admin/applications?page=${data.page + 1}`}>Next</Link>
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
