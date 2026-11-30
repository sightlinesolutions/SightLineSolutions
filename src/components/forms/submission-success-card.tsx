"use client";

import { CheckCircle2, ExternalLink } from "lucide-react";
import Link from "next/link";
import { CopyButton } from "@/components/contact/copy-button";
import { WhatsAppIcon } from "@/components/icons/brand-icons";
import { Button } from "@/components/ui/button";

export function SubmissionSuccessCard({
  title,
  referenceCode,
  description,
  whatsappUrl,
  whatsappDisplay,
  onReset,
}: {
  title: string;
  referenceCode: string;
  description: string;
  whatsappUrl?: string;
  whatsappDisplay?: string;
  onReset?: () => void;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-emerald-500/30 bg-surface p-6 shadow-sm sm:p-8"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <div>
          <h2 className="font-heading text-xl font-bold text-foreground">
            {title}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-foreground-muted">
            {description}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-muted px-4 py-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-foreground-muted">
            Your Reference Code
          </p>
          <p className="mt-0.5 font-heading text-lg font-bold tracking-wide text-foreground">
            {referenceCode}
          </p>
        </div>
        <CopyButton value={referenceCode} label="reference code" />
      </div>

      {whatsappUrl ? (
        <div className="mt-5 rounded-xl border border-emerald-500/25 bg-emerald-500/8 p-4">
          <p className="text-sm font-medium text-foreground">
            Continue on WhatsApp ({whatsappDisplay})
          </p>
          <p className="mt-1 text-xs leading-relaxed text-foreground-muted">
            WhatsApp click-to-chat opens a prefilled message—please press{" "}
            <strong>Send</strong> inside WhatsApp to start the conversation. Your
            submission is already safely stored in our database under{" "}
            <strong>{referenceCode}</strong> even if you close WhatsApp.
          </p>
          <div className="mt-3">
            <Button
              asChild
              className="bg-emerald-700 text-white hover:bg-emerald-800"
            >
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="h-4 w-4" />
                <span>Open WhatsApp Chat</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </Button>
          </div>
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-3">
        {onReset ? (
          <Button type="button" variant="secondary" onClick={onReset}>
            Submit Another Request
          </Button>
        ) : null}
        <Button asChild variant="outline">
          <Link href="/portfolio">Explore Portfolio</Link>
        </Button>
      </div>
    </div>
  );
}
