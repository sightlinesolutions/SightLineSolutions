import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import {
  ACADEMIC_INTEGRITY_NOTICE,
  DOMAIN_EXCLUSION_NOTICE,
} from "@/lib/constants/services";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms governing project enquiries, portfolio requests, idea submissions, and collaboration applications on SightLine Solutions.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <Badge variant="secondary">Legal</Badge>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Terms of Service
      </h1>
      <p className="mt-2 text-xs text-foreground-muted">
        Effective version: 2026-11
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-foreground-muted sm:text-base">
        <section className="space-y-2">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            1. Scope of Technical Services
          </h2>
          <p>{DOMAIN_EXCLUSION_NOTICE}</p>
        </section>

        <section className="space-y-2">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            2. Academic &amp; Evaluation Disclaimers
          </h2>
          <p>{ACADEMIC_INTEGRITY_NOTICE}</p>
        </section>

        <section className="space-y-2">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            3. Portfolio Project Listings &amp; Requests
          </h2>
          <p>
            Public portfolio items demonstrate SightLine Solutions&apos;
            technical capabilities across completed builds, prototypes, demos,
            and concepts. Listing a project does not guarantee immediate
            availability, identical delivery, or transfer of third-party
            software/hardware reuse rights; scope and terms are confirmed
            separately after review.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            4. Idea Submissions &amp; Intellectual Property
          </h2>
          <p>
            Submitting an idea through our platform does not automatically
            transfer intellectual-property ownership to SightLine Solutions.
            Do not upload passwords, private keys, confidential company/client
            files, or material you are not authorized to share. Collaboration
            ownership and confidentiality terms must be mutually agreed in
            writing before implementation begins.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            5. Collaboration &amp; Applications
          </h2>
          <p>
            Submitting a profile on our Work With Us page expresses interest in
            mentorship, freelance contributions, internships, or partnerships and
            does not imply a guaranteed offer of employment.
          </p>
        </section>
      </div>
    </div>
  );
}
