import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ACADEMIC_INTEGRITY_NOTICE,
  DOMAIN_EXCLUSION_NOTICE,
  PROCESS_STEPS,
  WHY_SIGHTLINE_PILLARS,
} from "@/lib/constants/services";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about SightLine Solutions — Empowering Student Innovation through honest technical mentorship, engineering execution, and documentation guidance.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <Badge variant="accent">About SightLine Solutions</Badge>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Empowering Student Innovation — Learn. Build. Innovate.
      </h1>
      <p className="mt-4 text-base leading-relaxed text-foreground-muted sm:text-lg">
        SightLine Solutions is a student-focused technical project and guidance
        studio dedicated to helping learners turn academic concepts into clean,
        well-documented software, AI, cyber security, and embedded hardware
        implementations.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        {WHY_SIGHTLINE_PILLARS.map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-border bg-surface p-6 shadow-xs"
          >
            <h2 className="font-heading text-lg font-semibold text-foreground">
              {item.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
              {item.description}
            </p>
          </div>
        ))}
      </div>

      <section className="mt-12 rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <h2 className="font-heading text-xl font-bold text-foreground">
          Our Collaboration Process
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROCESS_STEPS.map((step) => (
            <div
              key={step.step}
              className="rounded-xl border border-border bg-surface-muted/60 p-4"
            >
              <span className="text-xs font-bold text-primary">
                STEP {step.step}
              </span>
              <h3 className="mt-1 font-heading text-base font-semibold text-foreground">
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm text-foreground-muted">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10 space-y-4">
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/8 p-5 text-sm leading-relaxed text-foreground">
          <strong className="font-semibold">Focused Technical Scope: </strong>
          {DOMAIN_EXCLUSION_NOTICE}
        </div>
        <div className="rounded-2xl border border-border bg-surface-muted/60 p-5 text-sm leading-relaxed text-foreground-muted">
          <strong className="font-semibold text-foreground">
            Academic &amp; Professional Honesty:{" "}
          </strong>
          {ACADEMIC_INTEGRITY_NOTICE}
        </div>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Button asChild size="lg">
          <Link href="/request-project">Start a Project Enquiry</Link>
        </Button>
        <Button asChild size="lg" variant="secondary">
          <Link href="/portfolio">Explore Published Portfolio</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/work-with-us">Collaborate With Us</Link>
        </Button>
      </div>
    </div>
  );
}
