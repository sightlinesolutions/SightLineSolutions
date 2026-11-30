import { FolderSearch } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function EmptyPortfolioState({
  hasFilters = false,
  title,
  description,
}: {
  hasFilters?: boolean;
  title?: string;
  description?: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center sm:p-12">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <FolderSearch className="h-7 w-7" aria-hidden="true" />
      </div>
      <h2 className="mt-4 font-heading text-lg font-semibold text-foreground">
        {title ||
          (hasFilters
            ? "No published projects match these filters"
            : "Portfolio Showcase In Progress")}
      </h2>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-foreground-muted">
        {description ||
          (hasFilters
            ? "Try clearing one or more filters, or start a custom project enquiry tailored to your exact domain and requirements."
            : "Only verified, approved projects are published here. While new case studies are being curated, you can enquire directly about your topic or idea.")}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {hasFilters ? (
          <Button asChild variant="secondary">
            <Link href="/portfolio">Reset Filters</Link>
          </Button>
        ) : null}
        <Button asChild>
          <Link href="/request-project">Start a Project Enquiry</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/submit-idea">Submit Your Idea</Link>
        </Button>
      </div>
    </div>
  );
}
