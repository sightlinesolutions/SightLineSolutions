"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PROJECT_TYPE_OPTIONS } from "@/lib/constants/services";

interface FilterOption {
  id: string;
  name: string;
  slug: string;
}

export function PortfolioFilters({
  initialQuery,
  initialCategory,
  initialType,
  initialTag,
  initialTechnology,
  initialSort,
  categories,
  tags,
  technologies,
}: {
  initialQuery: string;
  initialCategory: string;
  initialType: string;
  initialTag: string;
  initialTechnology: string;
  initialSort: "featured" | "newest";
  categories: FilterOption[];
  tags: FilterOption[];
  technologies: string[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [type, setType] = useState(initialType);
  const [tag, setTag] = useState(initialTag);
  const [technology, setTechnology] = useState(initialTechnology);
  const [sort, setSort] = useState<"featured" | "newest">(initialSort);

  function pushFilters(next: {
    q: string;
    category: string;
    type: string;
    tag: string;
    tech: string;
    sort: "featured" | "newest";
  }) {
    const sp = new URLSearchParams();
    if (next.q.trim()) sp.set("q", next.q.trim());
    if (next.category) sp.set("category", next.category);
    if (next.type) sp.set("type", next.type);
    if (next.tag) sp.set("tag", next.tag);
    if (next.tech) sp.set("tech", next.tech);
    if (next.sort !== "featured") sp.set("sort", next.sort);
    const qs = sp.toString();
    router.push(qs ? `/portfolio?${qs}` : "/portfolio");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    pushFilters({
      q: query,
      category,
      type,
      tag,
      tech: technology,
      sort,
    });
  }

  function handleReset() {
    setQuery("");
    setCategory("");
    setType("");
    setTag("");
    setTechnology("");
    setSort("featured");
    router.push("/portfolio");
  }

  const hasAnyFilter = Boolean(
    query || category || type || tag || technology || sort !== "featured",
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-5"
      aria-label="Filter portfolio projects"
    >
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <label htmlFor="portfolio-search" className="sr-only">
            Search projects by title or keyword
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
            aria-hidden="true"
          />
          <Input
            id="portfolio-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title, keywords, or problem..."
            className="pl-9"
          />
        </div>

        <div>
          <label htmlFor="filter-category" className="sr-only">
            Filter by domain
          </label>
          <Select
            id="filter-category"
            value={category}
            onChange={(e) => {
              const val = e.target.value;
              setCategory(val);
              pushFilters({
                q: query,
                category: val,
                type,
                tag,
                tech: technology,
                sort,
              });
            }}
          >
            <option value="">All Domains</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label htmlFor="filter-type" className="sr-only">
            Filter by project type
          </label>
          <Select
            id="filter-type"
            value={type}
            onChange={(e) => {
              const val = e.target.value;
              setType(val);
              pushFilters({
                q: query,
                category,
                type: val,
                tag,
                tech: technology,
                sort,
              });
            }}
          >
            <option value="">All Project Types</option>
            {PROJECT_TYPE_OPTIONS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label htmlFor="filter-tech" className="sr-only">
            Filter by technology
          </label>
          <Select
            id="filter-tech"
            value={technology}
            onChange={(e) => {
              const val = e.target.value;
              setTechnology(val);
              pushFilters({
                q: query,
                category,
                type,
                tag,
                tech: val,
                sort,
              });
            }}
          >
            <option value="">All Technologies</option>
            {technologies.map((tech) => (
              <option key={tech} value={tech}>
                {tech}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label htmlFor="filter-sort" className="sr-only">
            Sort projects
          </label>
          <Select
            id="filter-sort"
            value={sort}
            onChange={(e) => {
              const val = e.target.value === "newest" ? "newest" : "featured";
              setSort(val);
              pushFilters({
                q: query,
                category,
                type,
                tag,
                tech: technology,
                sort: val,
              });
            }}
          >
            <option value="featured">Sort: Featured First</option>
            <option value="newest">Sort: Newest</option>
          </Select>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {tags.length > 0 ? (
            <div className="flex items-center gap-2">
              <label
                htmlFor="filter-tag"
                className="text-xs font-medium text-foreground-muted"
              >
                Tag:
              </label>
              <Select
                id="filter-tag"
                value={tag}
                onChange={(e) => {
                  const val = e.target.value;
                  setTag(val);
                  pushFilters({
                    q: query,
                    category,
                    type,
                    tag: val,
                    tech: technology,
                    sort,
                  });
                }}
                className="h-8 w-auto min-w-[140px] text-xs"
              >
                <option value="">All Tags</option>
                {tags.map((t) => (
                  <option key={t.id} value={t.slug}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {hasAnyFilter ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleReset}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </Button>
          ) : null}
          <Button type="submit" size="sm">
            Apply Search
          </Button>
        </div>
      </div>
    </form>
  );
}
