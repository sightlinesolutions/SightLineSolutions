import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjectEnquiryForm } from "@/components/forms/project-enquiry-form";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Request a Project",
  description:
    "Submit your student, mini, final-year, IEEE, or research project requirements and continue directly on WhatsApp.",
};

async function EnquiryFormLoader({
  searchParams,
}: {
  searchParams: Promise<{ similar?: string }>;
}) {
  const sp = await searchParams;
  return <ProjectEnquiryForm initialSimilarTitle={sp.similar} />;
}

export default function RequestProjectPage(
  props: PageProps<"/request-project">,
) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <Badge variant="default">Project Enquiry</Badge>
        <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Start a Project Enquiry
        </h1>
        <p className="mt-3 text-base leading-relaxed text-foreground-muted">
          Tell us your domain, project type, and requirements. We save your
          enquiry first with a tracking reference code and prepare a WhatsApp
          handoff to our primary desk.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-[520px] animate-pulse rounded-2xl border border-border bg-surface" />
        }
      >
        <EnquiryFormLoader searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
