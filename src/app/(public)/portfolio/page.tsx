import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EmptyPortfolioState } from "@/components/portfolio/empty-portfolio-state";
import { PortfolioCard } from "@/components/portfolio/portfolio-card";
import { PortfolioFilters } from "@/components/portfolio/portfolio-filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getPublishedPortfolioCatalog } from "@/server/queries/portfolio";

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "Browse published software, AI/ML, computer vision, cyber security, IoT, embedded systems, and ECE projects built and mentored at SightLine Solutions.",
};

function buildPageHref(
  params: Record<string, string | undefined>,
  targetPage: number,
) {
  const sp = new URLSearchParams();
  for (const [key, val] of Object.entries(params)) {
    if (val) sp.set(key, val);
  }
  if (targetPage > 1) sp.set("page", String(targetPage));
  else sp.delete("page");
  const qs = sp.toString();
  return qs ? `/portfolio?${qs}` : "/portfolio";
}

async function PortfolioCatalogContent({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    type?: string;
    tag?: string;
    tech?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const query = sp.q?.trim() ?? "";
  const categorySlug = sp.category?.trim() ?? "";
  const projectType = sp.type?.trim() ?? "";
  const tagSlug = sp.tag?.trim() ?? "";
  const technology = sp.tech?.trim() ?? "";
  const sort = sp.sort === "newest" ? "newest" : "featured";
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);

  const catalog = await getPublishedPortfolioCatalog({
    query,
    categorySlug,
    projectType,
    tagSlug,
    technology,
    sort,
    page,
    pageSize: 9,
  });

  const hasFilters = Boolean(
    query || categorySlug || projectType || tagSlug || technology,
  );

  return (
    <div className="space-y-8">
      <PortfolioFilters
        initialQuery={query}
        initialCategory={categorySlug}
        initialType={projectType}
        initialTag={tagSlug}
        initialTechnology={technology}
        initialSort={sort}
        categories={catalog.categories}
        tags={catalog.tags}
        technologies={catalog.technologies}
      />

      {catalog.items.length === 0 ? (
        <EmptyPortfolioState hasFilters={hasFilters} />
      ) : (
        <>
          <div className="flex items-center justify-between text-sm text-foreground-muted">
            <p>
              Showing{" "}
              <strong className="text-foreground">{catalog.items.length}</strong>{" "}
              of{" "}
              <strong className="text-foreground">{catalog.totalCount}</strong>{" "}
              published project{catalog.totalCount === 1 ? "" : "s"}
            </p>
            <p>
              Page {catalog.page} of {catalog.totalPages}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {catalog.items.map((project) => (
              <PortfolioCard key={project.id} project={project} />
            ))}
          </div>

          {catalog.totalPages > 1 ? (
            <nav
              aria-label="Portfolio pagination"
              className="flex items-center justify-center gap-2 pt-4"
            >
              {catalog.page > 1 ? (
                <Button asChild variant="secondary" size="sm">
                  <Link
                    href={buildPageHref(
                      {
                        q: query || undefined,
                        category: categorySlug || undefined,
                        type: projectType || undefined,
                        tag: tagSlug || undefined,
                        tech: technology || undefined,
                        sort: sort !== "featured" ? sort : undefined,
                      },
                      catalog.page - 1,
                    )}
                  >
                    Previous
                  </Link>
                </Button>
              ) : null}

              <span className="px-3 text-sm text-foreground-muted">
                {catalog.page} / {catalog.totalPages}
              </span>

              {catalog.page < catalog.totalPages ? (
                <Button asChild variant="secondary" size="sm">
                  <Link
                    href={buildPageHref(
                      {
                        q: query || undefined,
                        category: categorySlug || undefined,
                        type: projectType || undefined,
                        tag: tagSlug || undefined,
                        tech: technology || undefined,
                        sort: sort !== "featured" ? sort : undefined,
                      },
                      catalog.page + 1,
                    )}
                  >
                    Next
                  </Link>
                </Button>
              ) : null}
            </nav>
          ) : null}
        </>
      )}
    </div>
  );
}

export default function PortfolioPage(props: PageProps<"/portfolio">) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-8 max-w-3xl">
        <Badge variant="accent">Published Portfolio</Badge>
        <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Project Showcase
        </h1>
        <p className="mt-3 text-base leading-relaxed text-foreground-muted">
          Every listing below is an approved, published record from our
          database. Filter by domain, technology, or academic category—or send
          an enquiry if you need a custom build.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="h-28 animate-pulse rounded-2xl border border-border bg-surface" />
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-2xl border border-border bg-surface"
                />
              ))}
            </div>
          </div>
        }
      >
        <PortfolioCatalogContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
