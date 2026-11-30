import type { Metadata } from "next";
import { Suspense } from "react";
import { WorkWithUsForm } from "@/components/forms/work-with-us-form";
import { Badge } from "@/components/ui/badge";
import { getSiteSettings } from "@/server/services/settings";

export const metadata: Metadata = {
  title: "Work With Us",
  description:
    "Connect with SightLine Solutions for technical collaboration, internships, freelance engineering, mentorship, or partnerships.",
};

async function WorkWithUsLoader() {
  const settings = await getSiteSettings();
  return <WorkWithUsForm collaborationNote={settings.collaborationOpenNote} />;
}

export default function WorkWithUsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <Badge variant="accent">Collaborate</Badge>
        <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Work With Us
        </h1>
        <p className="mt-3 text-base leading-relaxed text-foreground-muted">
          We collaborate with capable developers, embedded hardware engineers,
          mentors, and partners. Rather than posting placeholder job ads, we
          review genuine collaboration profiles year-round.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-[500px] animate-pulse rounded-2xl border border-border bg-surface" />
        }
      >
        <WorkWithUsLoader />
      </Suspense>
    </div>
  );
}
