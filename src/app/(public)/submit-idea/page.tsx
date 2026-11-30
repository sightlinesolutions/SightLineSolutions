import type { Metadata } from "next";
import { IdeaSubmissionForm } from "@/components/forms/idea-submission-form";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Submit an Idea",
  description:
    "Submit a student innovation or project concept to SightLine Solutions for technical feasibility review.",
};

export default function SubmitIdeaPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <Badge variant="default">Innovation Desk</Badge>
        <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Submit Your Idea
        </h1>
        <p className="mt-3 text-base leading-relaxed text-foreground-muted">
          Share a technical problem and proposed solution you would like to
          explore or co-develop. Every submission receives a tracking reference
          code.
        </p>
      </div>

      <IdeaSubmissionForm />
    </div>
  );
}
