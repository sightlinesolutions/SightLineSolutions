import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Cpu,
  Eye,
  FileText,
  Lightbulb,
  Shield,
  Terminal,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { ContactChannelsGrid } from "@/components/contact/contact-channels";
import { WhatsAppIcon } from "@/components/icons/brand-icons";
import { SectionReveal } from "@/components/motion/reveal";
import { EmptyPortfolioState } from "@/components/portfolio/empty-portfolio-state";
import { PortfolioCard } from "@/components/portfolio/portfolio-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DEFAULT_CONTACT_CONFIG } from "@/lib/constants/contact";
import {
  ACADEMIC_INTEGRITY_NOTICE,
  DOMAIN_EXCLUSION_NOTICE,
  PROCESS_STEPS,
  SERVICE_CATEGORIES,
  WHY_SIGHTLINE_PILLARS,
} from "@/lib/constants/services";
import { getPublishedFeaturedProjects } from "@/server/queries/portfolio";
import { getSiteSettings } from "@/server/services/settings";

const ICON_MAP = {
  brain: Brain,
  eye: Eye,
  code: Terminal,
  shield: Shield,
  cpu: Cpu,
  "file-text": FileText,
} as const;

async function FeaturedPortfolioSection() {
  const { items } = await getPublishedFeaturedProjects(6);

  if (items.length === 0) {
    return <EmptyPortfolioState />;
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {items.map((project) => (
        <PortfolioCard key={project.id} project={project} />
      ))}
    </div>
  );
}

async function CommunityAndContactSection() {
  const settings = await getSiteSettings();

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 via-surface to-accent/10 p-8 sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <Badge variant="success">Student Community</Badge>
              <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Join the SightLine WhatsApp Community
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-foreground-muted sm:text-base">
                Stay informed about project showcases, technical walkthroughs,
                and engineering announcements. Joining is strictly voluntary via
                our official invite link.
              </p>
            </div>
            <div className="shrink-0">
              {settings.whatsappGroupUrl ? (
                <Button asChild size="lg" className="bg-emerald-700 text-white hover:bg-emerald-800">
                  <a
                    href={settings.whatsappGroupUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <WhatsAppIcon className="h-5 w-5" />
                    <span>Join WhatsApp Community</span>
                  </a>
                </Button>
              ) : (
                <Button asChild size="lg" variant="secondary">
                  <Link href="/contact#community">
                    <WhatsAppIcon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    <span>Connect via WhatsApp</span>
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section
        id="contact-section"
        className="border-t border-border bg-surface-muted/50 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge variant="default">Direct Support</Badge>
              <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Reach SightLine Solutions Directly
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-foreground-muted sm:text-base">
                Click any platform card to call, email, chat on WhatsApp, or
                visit our Instagram page immediately.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/contact">
                <span>Full Contact Page</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="mt-8">
            <ContactChannelsGrid contact={settings} compact />
          </div>
        </div>
      </section>
    </>
  );
}

export default function HomePage() {
  return (
    <div>
      {/* 1. Hero */}
      <section className="relative overflow-hidden border-b border-border studio-grid-bg">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-0 h-80 w-80 rounded-full bg-primary/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-0 h-72 w-72 rounded-full bg-accent/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Badge variant="accent">Learn. Build. Innovate.</Badge>
              <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-5xl lg:leading-[1.12]">
                Empowering Student Innovation Across Software, AI &amp; Embedded
                Systems
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-foreground-muted sm:text-lg">
                SightLine Solutions guides students and innovators from initial
                concept to working implementation—spanning AI/ML, Data Science,
                Computer Vision, Web &amp; Mobile Apps, Cyber Security, IoT,
                Embedded Hardware, documentation, and viva preparation.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Button asChild size="lg">
                  <Link href="/portfolio">
                    <span>Explore Portfolio</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="secondary">
                  <Link href="/request-project">Start a Project</Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-border bg-surface/95 p-6 shadow-lg backdrop-blur-xs">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Focused Technical Disciplines
                </p>
                <ul className="mt-4 space-y-3 text-sm text-foreground">
                  {[
                    "AI, Machine Learning, Deep Learning & Computer Vision",
                    "Python, Full-Stack Web & Cross-Platform Mobile Builds",
                    "Cyber Security & Defensive Network Analysis",
                    "IoT, Microcontrollers, Embedded Systems & ECE",
                    "Mini, Main / Final-Year, IEEE & Research Support",
                    "Documentation, Seminar Reports, PPTs & Viva Prep",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 rounded-xl border border-border bg-surface-muted px-3.5 py-2.5 text-xs leading-relaxed text-foreground-muted">
                  {DOMAIN_EXCLUSION_NOTICE}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Services Overview */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <SectionReveal>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge variant="default">Core Capabilities</Badge>
              <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Technical Domains &amp; Academic Support
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-foreground-muted sm:text-base">
                Structured engineering guidance tailored for mini, final-year,
                IEEE, and research prototypes.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/services">
                <span>View All Services</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </SectionReveal>

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SERVICE_CATEGORIES.map((service) => {
            const Icon = ICON_MAP[service.iconName];
            return (
              <Link
                key={service.id}
                href={`/services#${service.slug}`}
                className="group flex flex-col rounded-2xl border border-border bg-surface p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary-fill group-hover:text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-heading text-lg font-semibold text-foreground group-hover:text-primary">
                  {service.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-foreground-muted">
                  {service.summary}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                  <span>Explore deliverables</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Portfolio */}
      <section className="border-y border-border bg-surface-muted/40 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge variant="accent">Published Work</Badge>
              <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Featured Projects
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-foreground-muted sm:text-base">
                Real, published case studies and builds maintained by our team.
                Drafts and unverified work are never displayed.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/portfolio">
                <span>Browse Portfolio</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="mt-8">
            <Suspense
              fallback={
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {[0, 1, 2].map((idx) => (
                    <div
                      key={idx}
                      className="h-80 animate-pulse rounded-2xl border border-border bg-surface"
                    />
                  ))}
                </div>
              }
            >
              <FeaturedPortfolioSection />
            </Suspense>
          </div>
        </div>
      </section>

      {/* 4. How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <SectionReveal>
          <div className="max-w-2xl">
            <Badge variant="default">Workflow</Badge>
            <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              How SightLine Works With You
            </h2>
            <p className="mt-2 text-sm text-foreground-muted sm:text-base">
              A transparent, milestone-driven collaboration designed around
              student understanding and review timelines.
            </p>
          </div>
        </SectionReveal>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {PROCESS_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-border bg-surface p-5 shadow-xs"
            >
              <span className="font-heading text-xs font-bold tracking-wider text-primary">
                STEP {item.step}
              </span>
              <h3 className="mt-2 font-heading text-base font-semibold text-foreground">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Why SightLine */}
      <section className="border-y border-border bg-surface-muted/40 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <Badge variant="default">Why SightLine</Badge>
              <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Built for Real Learning, Not Black-Box Handovers
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-foreground-muted sm:text-base">
                Every student review expects clarity on architecture, datasets,
                hardware schematics, and trade-offs. We prioritize clear
                mentorship and clean engineering.
              </p>
              <p className="mt-4 rounded-xl border border-border bg-surface p-4 text-xs leading-relaxed text-foreground-muted">
                {ACADEMIC_INTEGRITY_NOTICE}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {WHY_SIGHTLINE_PILLARS.map((pillar) => (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-border bg-surface p-5 shadow-xs"
                >
                  <h3 className="font-heading text-base font-semibold text-foreground">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Submit an Idea CTA */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-primary/25 bg-gradient-to-r from-primary/10 via-surface to-accent/10 p-8 sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                <Lightbulb className="h-4 w-4" aria-hidden="true" />
                <span>Got a Problem Statement or Innovation Idea?</span>
              </div>
              <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Share Your Idea for Technical Feasibility &amp; Collaboration
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-foreground-muted sm:text-base">
                Submit a problem statement and proposed concept. Submitting an
                idea never transfers intellectual-property ownership—terms are
                always discussed separately.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/submit-idea">Submit an Idea</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/work-with-us">Work With Us</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 7 & 8. WhatsApp Community + Contact Section */}
      <Suspense
        fallback={
          <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <ContactChannelsGrid contact={DEFAULT_CONTACT_CONFIG} compact />
          </section>
        }
      >
        <CommunityAndContactSection />
      </Suspense>
    </div>
  );
}
