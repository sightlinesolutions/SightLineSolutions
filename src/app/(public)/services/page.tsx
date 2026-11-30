import {
  Brain,
  CheckCircle2,
  Cpu,
  Eye,
  FileText,
  Shield,
  Terminal,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ACADEMIC_INTEGRITY_NOTICE,
  DOMAIN_EXCLUSION_NOTICE,
  PROJECT_TYPE_OPTIONS,
  SERVICE_CATEGORIES,
} from "@/lib/constants/services";

export const metadata: Metadata = {
  title: "Services & Technical Domains",
  description:
    "Explore SightLine Solutions technical project development and academic guidance across AI/ML, Deep Learning, Data Science, Computer Vision, Software, Cyber Security, IoT, Embedded Systems, and ECE.",
};

const ICON_MAP = {
  brain: Brain,
  eye: Eye,
  code: Terminal,
  shield: Shield,
  cpu: Cpu,
  "file-text": FileText,
} as const;

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="max-w-3xl">
        <Badge variant="default">Services &amp; Capabilities</Badge>
        <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Specialized Project Engineering &amp; Student Mentorship
        </h1>
        <p className="mt-4 text-base leading-relaxed text-foreground-muted">
          We support students across software, artificial intelligence,
          security, and electronics hardware builds—from prototype scoping
          through code walkthroughs, documentation, and viva preparation.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {PROJECT_TYPE_OPTIONS.map((item) => (
          <Badge key={item.value} variant="accent" className="px-3 py-1 text-xs">
            {item.label}
          </Badge>
        ))}
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {SERVICE_CATEGORIES.map((service) => {
          const Icon = ICON_MAP[service.iconName];
          return (
            <section
              key={service.id}
              id={service.slug}
              className="scroll-mt-24 rounded-2xl border border-border bg-surface p-6 shadow-xs"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="font-heading text-xl font-semibold text-foreground">
                  {service.title}
                </h2>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-foreground-muted">
                {service.summary}
              </p>

              <div className="mt-5 grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
                    Focus Areas
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-foreground">
                    {service.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
                    Typical Deliverables
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-foreground-muted">
                    {service.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-2">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                          aria-hidden="true"
                        />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-10 space-y-4">
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/8 p-5 text-sm text-foreground">
          <strong className="font-semibold">Scope Boundary: </strong>
          {DOMAIN_EXCLUSION_NOTICE}
        </div>
        <div className="rounded-2xl border border-border bg-surface-muted/60 p-5 text-sm text-foreground-muted">
          {ACADEMIC_INTEGRITY_NOTICE}
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Button asChild size="lg">
          <Link href="/request-project">Request a Custom Project</Link>
        </Button>
        <Button asChild size="lg" variant="secondary">
          <Link href="/portfolio">See Published Projects</Link>
        </Button>
      </div>
    </div>
  );
}
