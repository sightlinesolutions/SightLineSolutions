import { Paperclip } from "lucide-react";
import Link from "next/link";
import {
  InboxFilterBar,
  InboxMutationPanel,
} from "@/components/admin/inbox-controls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth/guard";
import {
  deleteEnquiryAction,
  updateEnquiryInboxAction,
} from "@/server/actions/admin-inboxes";
import { getAdminEnquiries } from "@/server/queries/admin";

const STATUSES = [
  "NEW",
  "CONTACTED",
  "IN_DISCUSSION",
  "CONVERTED",
  "CLOSED",
] as const;

export default async function AdminEnquiriesPage(props: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  await requireAdminPage();
  const sp = await props.searchParams;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const data = await getAdminEnquiries({
    query: sp.q,
    status: sp.status,
    page,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Project Enquiries ({data.totalCount})
        </h1>
        <p className="mt-1 text-sm text-foreground-muted">
          Custom student and research project enquiries submitted via the site.
        </p>
      </div>

      <InboxFilterBar
        query={sp.q}
        status={sp.status}
        statuses={STATUSES}
        exportEntity="enquiries"
      />

      {data.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-foreground-muted">
          No enquiries match the current filter.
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
                    <Badge variant="accent">{item.projectType}</Badge>
                  </div>
                  <h2 className="mt-2 font-heading text-lg font-semibold text-foreground">
                    {item.title}
                  </h2>
                  <p className="text-xs text-foreground-muted">
                    {item.name} • {item.phone}
                    {item.email ? ` • ${item.email}` : ""}
                    {item.institution ? ` • ${item.institution}` : ""}
                  </p>
                </div>
                <span className="text-xs text-foreground-muted">
                  {item.createdAt.toISOString().replace("T", " ").slice(0, 16)} UTC
                </span>
              </div>

              <div className="grid gap-3 text-sm sm:grid-cols-3">
                <div>
                  <span className="text-xs font-semibold text-foreground-muted">
                    Domain:
                  </span>{" "}
                  {item.domain}
                </div>
                <div>
                  <span className="text-xs font-semibold text-foreground-muted">
                    Technologies:
                  </span>{" "}
                  {item.technologies || "Not specified"}
                </div>
                <div>
                  <span className="text-xs font-semibold text-foreground-muted">
                    Timeline / Budget:
                  </span>{" "}
                  {[item.deadline, item.budgetRange].filter(Boolean).join(" / ") ||
                    "Not specified"}
                </div>
              </div>

              <p className="whitespace-pre-line rounded-xl border border-border bg-surface-muted/40 p-3.5 text-sm text-foreground">
                {item.description}
              </p>

              {item.attachmentKey ? (
                <div>
                  <Button asChild size="sm" variant="outline">
                    <a
                      href={`/api/uploads/private-download?type=enquiry&id=${encodeURIComponent(item.id)}`}
                    >
                      <Paperclip className="h-4 w-4" aria-hidden="true" />
                      <span>
                        Download Attachment ({item.attachmentName || "file"})
                      </span>
                    </a>
                  </Button>
                </div>
              ) : null}

              <InboxMutationPanel
                id={item.id}
                initialStatus={item.status}
                initialNotes={item.adminNotes}
                statuses={STATUSES}
                onSave={updateEnquiryInboxAction}
                onDelete={deleteEnquiryAction}
              />
            </article>
          ))}
        </div>
      )}

      {data.totalPages > 1 ? (
        <div className="flex justify-center gap-2">
          {data.page > 1 ? (
            <Button asChild size="sm" variant="secondary">
              <Link
                href={`/admin/enquiries?page=${data.page - 1}${sp.q ? `&q=${encodeURIComponent(sp.q)}` : ""}${sp.status ? `&status=${encodeURIComponent(sp.status)}` : ""}`}
              >
                Previous
              </Link>
            </Button>
          ) : null}
          <span className="px-3 py-1 text-sm text-foreground-muted">
            Page {data.page} of {data.totalPages}
          </span>
          {data.page < data.totalPages ? (
            <Button asChild size="sm" variant="secondary">
              <Link
                href={`/admin/enquiries?page=${data.page + 1}${sp.q ? `&q=${encodeURIComponent(sp.q)}` : ""}${sp.status ? `&status=${encodeURIComponent(sp.status)}` : ""}`}
              >
                Next
              </Link>
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
