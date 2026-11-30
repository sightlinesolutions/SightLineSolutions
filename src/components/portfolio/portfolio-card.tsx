import { ArrowRight, Layers, Sparkles } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  PROJECT_STAGE_OPTIONS,
  PROJECT_TYPE_OPTIONS,
} from "@/lib/constants/services";

export interface PortfolioCardData {
  id: string;
  title: string;
  slug: string;
  summary: string;
  projectType: string;
  projectStage: string;
  technologies: string[];
  featured: boolean;
  category: {
    name: string;
    slug: string;
  };
  images: Array<{
    url: string;
    altText: string;
  }>;
  tags: Array<{
    tag: {
      name: string;
      slug: string;
    };
  }>;
}

const typeLabelMap = new Map<string, string>(
  PROJECT_TYPE_OPTIONS.map((t) => [t.value, t.label]),
);
const stageLabelMap = new Map<string, string>(
  PROJECT_STAGE_OPTIONS.map((s) => [s.value, s.label]),
);

export function PortfolioCard({ project }: { project: PortfolioCardData }) {
  const cover = project.images[0];
  const typeLabel = typeLabelMap.get(project.projectType) ?? project.projectType;
  const stageLabel =
    stageLabelMap.get(project.projectStage) ?? project.projectStage;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
      <Link
        href={`/portfolio/${project.slug}`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover.url}
            alt={cover.altText}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 studio-grid-bg px-4 text-center">
            <Layers className="h-8 w-8 text-primary/60" aria-hidden="true" />
            <span className="text-xs font-medium text-foreground-muted">
              {project.category.name}
            </span>
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {project.featured ? (
            <Badge variant="default" className="bg-primary-fill text-white shadow-xs">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Featured
            </Badge>
          ) : null}
          <Badge
            variant="secondary"
            className="bg-surface/90 text-foreground backdrop-blur-xs"
          >
            {stageLabel}
          </Badge>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-foreground-muted">
          <span className="text-primary">{project.category.name}</span>
          <span aria-hidden="true">•</span>
          <span>{typeLabel}</span>
        </div>

        <h3 className="mt-2 font-heading text-lg font-semibold leading-snug text-foreground">
          <Link
            href={`/portfolio/${project.slug}`}
            className="hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {project.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-foreground-muted">
          {project.summary}
        </p>

        {project.technologies.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.technologies.slice(0, 4).map((tech) => (
              <Badge key={tech} variant="secondary" className="text-[11px]">
                {tech}
              </Badge>
            ))}
            {project.technologies.length > 4 ? (
              <Badge variant="secondary" className="text-[11px]">
                +{project.technologies.length - 4}
              </Badge>
            ) : null}
          </div>
        ) : null}

        <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
          <Link
            href={`/portfolio/${project.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            <span>View Details</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href={`/request-portfolio?project=${encodeURIComponent(project.slug)}`}
            className="text-xs font-medium text-foreground-muted hover:text-foreground"
          >
            Request Project
          </Link>
        </div>
      </div>
    </article>
  );
}
