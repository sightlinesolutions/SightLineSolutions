"use client";

import { Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  deletePortfolioProjectAction,
  togglePortfolioFeaturedAction,
  updatePortfolioStatusAction,
} from "@/server/actions/admin-portfolio";

export function PortfolioListActions({
  id,
  status,
  featured,
}: {
  id: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  featured: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function runStatus(next: "DRAFT" | "PUBLISHED" | "ARCHIVED") {
    setBusy(true);
    try {
      await updatePortfolioStatusAction(id, next);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function runFeatured() {
    setBusy(true);
    try {
      await togglePortfolioFeaturedAction(id, !featured);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function runDelete() {
    if (!window.confirm("Permanently delete this portfolio project and its uploaded images?")) {
      return;
    }
    setBusy(true);
    try {
      await deletePortfolioProjectAction(id);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button asChild size="sm" variant="secondary">
        <Link href={`/admin/portfolio/${id}/edit`}>Edit</Link>
      </Button>

      {status !== "PUBLISHED" ? (
        <Button
          type="button"
          size="sm"
          disabled={busy}
          onClick={() => runStatus("PUBLISHED")}
        >
          Publish
        </Button>
      ) : (
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={() => runStatus("ARCHIVED")}
        >
          Archive
        </Button>
      )}

      <Button
        type="button"
        size="sm"
        variant={featured ? "accent" : "outline"}
        disabled={busy}
        onClick={runFeatured}
        title={featured ? "Remove featured flag" : "Feature on home page"}
      >
        <Star className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{featured ? "Featured" : "Feature"}</span>
      </Button>

      <Button
        type="button"
        size="sm"
        variant="ghost"
        disabled={busy}
        onClick={runDelete}
        aria-label="Delete project"
      >
        <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
      </Button>
    </div>
  );
}
