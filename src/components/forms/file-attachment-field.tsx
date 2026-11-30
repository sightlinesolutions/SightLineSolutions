"use client";

import { FileCheck2, Loader2, Paperclip, Trash2 } from "lucide-react";
import { useState, type ChangeEvent } from "react";
import { Label } from "@/components/ui/label";

export interface UploadedAttachmentMeta {
  key: string;
  name: string;
  mime: string;
  size: number;
}

export function FileAttachmentField({
  id,
  label,
  helperText,
  purpose,
  accept,
  turnstileToken,
  value,
  onChange,
}: {
  id: string;
  label: string;
  helperText: string;
  purpose: "enquiry-attachment" | "idea-attachment" | "application-resume";
  accept: string;
  turnstileToken?: string;
  value: UploadedAttachmentMeta | null;
  onChange: (next: UploadedAttachmentMeta | null) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError(null);
    if (file.size > 5 * 1024 * 1024) {
      setError("File exceeds the 5 MB limit.");
      return;
    }

    setUploading(true);
    try {
      const presignRes = await fetch("/api/uploads/public-presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          purpose,
          fileName: file.name,
          mimeType: file.type || "application/octet-stream",
          sizeBytes: file.size,
          turnstileToken,
        }),
      });

      const presignJson = (await presignRes.json()) as {
        uploadUrl?: string;
        storageKey?: string;
        error?: string;
      };

      if (!presignRes.ok || !presignJson.uploadUrl || !presignJson.storageKey) {
        setError(presignJson.error || "Could not prepare upload.");
        return;
      }

      const uploadRes = await fetch(presignJson.uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type || "application/octet-stream",
        },
        body: file,
      });

      if (!uploadRes.ok) {
        setError("File upload failed. Please check file type and try again.");
        return;
      }

      onChange({
        key: presignJson.storageKey,
        name: file.name,
        mime: file.type || "application/octet-stream",
        size: file.size,
      });
    } catch {
      setError("Network error during upload. You can still submit without a file.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>

      {value ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-muted px-3.5 py-2.5 text-sm">
          <div className="flex min-w-0 items-center gap-2">
            <FileCheck2
              className="h-4 w-4 shrink-0 text-success"
              aria-hidden="true"
            />
            <span className="truncate font-medium text-foreground">
              {value.name}
            </span>
            <span className="shrink-0 text-xs text-foreground-muted">
              ({Math.max(1, Math.round(value.size / 1024))} KB)
            </span>
          </div>
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label="Remove attached file"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-foreground-muted hover:bg-surface hover:text-destructive cursor-pointer"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-input-border bg-surface px-4 py-3 text-sm transition-colors hover:border-primary/50 hover:bg-surface-muted/50"
        >
          <span className="flex items-center gap-2 text-foreground-muted">
            {uploading ? (
              <Loader2
                className="h-4 w-4 animate-spin text-primary"
                aria-hidden="true"
              />
            ) : (
              <Paperclip className="h-4 w-4 text-primary" aria-hidden="true" />
            )}
            <span>{uploading ? "Uploading securely..." : "Choose file (optional)"}</span>
          </span>
          <span className="text-xs font-medium text-primary">Max 5 MB</span>
          <input
            id={id}
            type="file"
            accept={accept}
            disabled={uploading}
            onChange={handleFileSelect}
            className="sr-only"
          />
        </label>
      )}

      <p className="text-xs text-foreground-muted">{helperText}</p>
      {error ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
