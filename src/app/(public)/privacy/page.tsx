import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { getSiteSettings } from "@/server/services/settings";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How SightLine Solutions collects, stores, secures, retains, and deletes personal data submitted through enquiries, ideas, and collaboration forms.",
};

async function PrivacyContent() {
  const settings = await getSiteSettings();

  return (
    <div className="mt-8 space-y-6 text-sm leading-relaxed text-foreground-muted sm:text-base">
      <section className="space-y-2">
        <h2 className="font-heading text-lg font-semibold text-foreground">
          1. Information We Collect
        </h2>
        <p>
          We collect only the information you voluntarily provide when
          submitting a Project Enquiry, Portfolio Request, Idea Submission, or
          Work With Us application—such as your name, WhatsApp/phone number,
          email address, institution, project details, and optional supporting
          attachments or resumes.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-heading text-lg font-semibold text-foreground">
          2. Purpose of Processing
        </h2>
        <p>
          Submitted data is used strictly to evaluate technical feasibility,
          respond to your project or collaboration request, coordinate via your
          preferred contact method (WhatsApp, phone, or email), and maintain
          internal reference records. We never sell or rent personal data.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-heading text-lg font-semibold text-foreground">
          3. Storage, Security &amp; Private Attachments
        </h2>
        <p>
          Form submissions are stored in a secured PostgreSQL database over TLS.
          Uploaded files (requirements documents and resumes) are validated on
          the server, stored in private object storage without public links, and
          accessed solely by authenticated SightLine administrators through
          short-lived signed URLs.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-heading text-lg font-semibold text-foreground">
          4. Data Retention
        </h2>
        <p>
          Standard enquiry, idea, and collaboration records (including attached
          files) are retained for up to{" "}
          <strong className="text-foreground">{settings.retentionDays} days</strong>{" "}
          unless an active project engagement requires longer record-keeping or
          you request earlier deletion.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-heading text-lg font-semibold text-foreground">
          5. Your Rights &amp; Deletion Requests
        </h2>
        <p>
          You may request access to, correction of, or deletion of your
          submitted records and attachments at any time by emailing{" "}
          <a
            href={`mailto:${settings.email}`}
            className="font-medium text-primary underline underline-offset-2"
          >
            {settings.email}
          </a>{" "}
          with your submission reference code (e.g., <code>SL-ENQ-...</code>).
        </p>
      </section>
    </div>
  );
}

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <Badge variant="secondary">Legal</Badge>
      <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-foreground-muted">
        Policy version: 2026-11
      </p>

      <Suspense
        fallback={
          <div className="mt-8 h-64 animate-pulse rounded-2xl border border-border bg-surface" />
        }
      >
        <PrivacyContent />
      </Suspense>
    </div>
  );
}
