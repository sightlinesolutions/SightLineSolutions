import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  GitBranch,
  Layers,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  PROJECT_STAGE_OPTIONS,
  PROJECT_TYPE_OPTIONS,
} from "@/lib/constants/services";
import { getPublishedProjectBySlug } from "@/server/queries/portfolio";

const typeMap = new Map<string, string>(
  PROJECT_TYPE_OPTIONS.map((t) => [t.value, t.label]),
);
const stageMap = new Map<string, string>(
  PROJECT_STAGE_OPTIONS.map((s) => [s.value, s.label]),
);

export async function generateMetadata(
  props: PageProps<"/portfolio/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) {
    return { title: "Project Not Found" };
  }
  return {
    title: project.seoTitle || project.title,
    description: project.seoDescription || project.summary,
  };
}

async function PortfolioDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) {
    notFound();
  }

  const typeLabel = typeMap.get(project.projectType) ?? project.projectType;
  const stageLabel = stageMap.get(project.projectStage) ?? project.projectStage;

  return (
    <article className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <Link
        href="/portfolio"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground-muted hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Portfolio</span>
      </Link>

      <header className="mt-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="default">{project.category.name}</Badge>
          <Badge variant="secondary">{typeLabel}</Badge>
          <Badge variant="accent">{stageLabel}</Badge>
        </div>

        <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {project.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-foreground-muted sm:text-lg">
          {project.summary}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link
              href={`/request-portfolio?project=${encodeURIComponent(project.slug)}`}
            >
              Request This Project
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link
              href={`/request-project?similar=${encodeURIComponent(project.title)}`}
            >
              Discuss a Similar Idea
            </Link>
          </Button>
          {project.demoUrl ? (
            <Button asChild size="lg" variant="outline">
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                <span>Live Demo</span>
              </a>
            </Button>
          ) : null}
          {project.repositoryUrl ? (
            <Button asChild size="lg" variant="outline">
              <a
                href={project.repositoryUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <GitBranch className="h-4 w-4" aria-hidden="true" />
                <span>Public Repository</span>
              </a>
            </Button>
          ) : null}
        </div>
      </header>

      {project.images.length > 0 ? (
        <section aria-label="Project gallery" className="mt-10 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {project.images.map((image, idx) => (
              <figure
                key={image.id}
                className={`overflow-hidden rounded-2xl border border-border bg-surface ${
                  idx === 0 ? "md:col-span-2" : ""
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.url}
                  alt={image.altText}
                  className="max-h-[460px] w-full object-cover"
                />
                {image.caption ? (
                  <figcaption className="border-t border-border px-4 py-2.5 text-xs text-foreground-muted">
                    {image.caption}
                  </figcaption>
                ) : null}
              </figure>
            ))}
          </div>
        </section>
      ) : (
        <div className="mt-10 flex h-44 items-center justify-center rounded-2xl border border-border bg-surface-muted/50 studio-grid-bg">
          <div className="flex flex-col items-center gap-2 text-foreground-muted">
            <Layers className="h-7 w-7 text-primary/70" aria-hidden="true" />
            <span className="text-xs font-medium">
              Project screenshots pending upload by admin
            </span>
          </div>
        </div>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <section>
            <h2 className="font-heading text-xl font-semibold text-foreground">
              Overview
            </h2>
            <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-foreground-muted sm:text-base">
              {project.description}
            </div>
          </section>

          <section>
            <h2 className="font-heading text-xl font-semibold text-foreground">
              Problem Statement
            </h2>
            <div className="mt-3 whitespace-pre-line rounded-2xl border border-border bg-surface p-5 text-sm leading-relaxed text-foreground-muted">
              {project.problemStatement}
            </div>
          </section>

          <section>
            <h2 className="font-heading text-xl font-semibold text-foreground">
              Objectives
            </h2>
            <ul className="mt-3 space-y-2">
              {project.objectives.map((obj) => (
                <li
                  key={obj}
                  className="flex items-start gap-2.5 text-sm text-foreground"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="font-heading text-xl font-semibold text-foreground">
              Key Features
            </h2>
            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {project.features.map((feat) => (
                <li
                  key={feat}
                  className="rounded-xl border border-border bg-surface p-3.5 text-sm text-foreground"
                >
                  {feat}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Technology Stack
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <Badge key={tech} variant="secondary">
                  {tech}
                </Badge>
              ))}
            </div>
          </div>

          {project.tags.length > 0 ? (
            <div className="rounded-2xl border border-border bg-surface p-5">
              <h2 className="font-heading text-base font-semibold text-foreground">
                Tags
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.tags.map(({ tag }) => (
                  <Link
                    key={tag.id}
                    href={`/portfolio?tag=${encodeURIComponent(tag.slug)}`}
                  >
                    <Badge variant="default">#{tag.name}</Badge>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          <div className="rounded-2xl border border-border bg-surface-muted/60 p-5 text-xs leading-relaxed text-foreground-muted">
            Listing a project does not guarantee immediate availability,
            identical delivery, or transfer of third-party reuse rights. Scope
            and deliverables are confirmed individually on request.
          </div>
        </aside>
      </div>
    </article>
  );
}

export default function PortfolioDetailPage(
  props: PageProps<"/portfolio/[slug]">,
) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-14">
          <div className="h-96 animate-pulse rounded-2xl border border-border bg-surface" />
        </div>
      }
    >
      <PortfolioDetailContent params={props.params} />
    </Suspense>
  );
}
