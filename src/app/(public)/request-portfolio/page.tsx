import type { Metadata } from "next";
import { Suspense } from "react";
import { PortfolioRequestForm } from "@/components/forms/portfolio-request-form";
import { Badge } from "@/components/ui/badge";
import { getPublishedProjectOptionsForRequestForm } from "@/server/queries/portfolio";

export const metadata: Metadata = {
  title: "Request a Portfolio Project",
  description:
    "Enquire about adapting or discussing a published portfolio project listed by SightLine Solutions.",
};

async function PortfolioRequestLoader({
  searchParams,
}: {
  searchParams: Promise<{ project?: string }>;
}) {
  const [sp, projects] = await Promise.all([
    searchParams,
    getPublishedProjectOptionsForRequestForm(),
  ]);

  const matched = sp.project
    ? projects.find((p) => p.slug === sp.project)
    : undefined;

  return (
    <PortfolioRequestForm
      projects={projects}
      preselectedId={matched?.id}
    />
  );
}

export default function RequestPortfolioPage(
  props: PageProps<"/request-portfolio">,
) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <Badge variant="accent">Portfolio Request</Badge>
        <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Request a Listed Portfolio Project
        </h1>
        <p className="mt-3 text-base leading-relaxed text-foreground-muted">
          Select a published showcase item and tell us how you would like to
          adapt or build upon it. Scope and availability are always confirmed
          individually.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-[460px] animate-pulse rounded-2xl border border-border bg-surface" />
        }
      >
        <PortfolioRequestLoader searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
