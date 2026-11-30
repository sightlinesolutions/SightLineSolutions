"use client";

import { Download, Loader2, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function InboxFilterBar({
  query,
  status,
  statuses,
  exportEntity,
}: {
  query?: string;
  status?: string;
  statuses: readonly string[];
  exportEntity: "enquiries" | "portfolio-requests" | "ideas" | "applications";
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4">
      <form method="GET" className="flex flex-wrap items-center gap-3">
        <Input
          name="q"
          defaultValue={query ?? ""}
          placeholder="Search reference code, name, contact..."
          className="w-64"
        />
        <Select name="status" defaultValue={status ?? ""} className="w-44">
          <option value="">All Statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, " ")}
            </option>
          ))}
        </Select>
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>

      <Button asChild variant="outline" size="sm">
        <a href={`/api/admin/export/${exportEntity}`}>
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Export CSV</span>
        </a>
      </Button>
    </div>
  );
}

export function InboxMutationPanel({
  id,
  initialStatus,
  initialNotes,
  statuses,
  onSave,
  onDelete,
}: {
  id: string;
  initialStatus: string;
  initialNotes: string | null;
  statuses: readonly string[];
  onSave: (input: {
    id: string;
    status: string;
    adminNotes?: string;
  }) => Promise<{ ok: true } | { ok: false; error: string }>;
  onDelete: (id: string) => Promise<{ ok: true } | { ok: false; error: string }>;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [notes, setNotes] = useState(initialNotes ?? "");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await onSave({ id, status, adminNotes: notes });
      setFeedback(res.ok ? "Saved" : res.error);
      if (res.ok) router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (
      !window.confirm(
        "Permanently delete this record and any attached file? This cannot be undone.",
      )
    ) {
      return;
    }
    setDeleting(true);
    try {
      const res = await onDelete(id);
      if (res.ok) router.refresh();
      else setFeedback(res.error);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-3 rounded-xl border border-border bg-surface-muted/50 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`status-${id}`}>Status</Label>
          <Select
            id={`status-${id}`}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, " ")}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex items-end justify-end gap-2">
          <Button
            type="button"
            size="sm"
            disabled={saving || deleting}
            onClick={handleSave}
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Save Status &amp; Notes</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={saving || deleting}
            onClick={handleDelete}
            aria-label="Delete record"
          >
            <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor={`notes-${id}`}>Admin Notes</Label>
        <Textarea
          id={`notes-${id}`}
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Internal follow-up notes..."
        />
      </div>

      {feedback ? (
        <p className="text-xs font-medium text-primary">{feedback}</p>
      ) : null}
    </div>
  );
}
