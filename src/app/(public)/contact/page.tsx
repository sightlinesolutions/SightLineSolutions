import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ContactChannelsGrid } from "@/components/contact/contact-channels";
import { WhatsAppIcon } from "@/components/icons/brand-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DEFAULT_CONTACT_CONFIG } from "@/lib/constants/contact";
import { getSiteSettings } from "@/server/services/settings";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Connect with SightLine Solutions by phone, WhatsApp, email, or Instagram to discuss student projects, ideas, or collaboration.",
};

async function ContactContent() {
  const settings = await getSiteSettings();

  return (
    <div className="space-y-12">
      <ContactChannelsGrid contact={settings} />

      <section
        id="community"
        className="scroll-mt-24 rounded-3xl border border-emerald-500/25 bg-emerald-500/8 p-6 sm:p-8"
      >
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <h2 className="font-heading text-xl font-bold text-foreground">
              SightLine WhatsApp Community
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
              {settings.whatsappGroupUrl
                ? "Join our official WhatsApp group via the invite link below. We never add anyone automatically."
                : "Our official WhatsApp Community invite link can be requested directly through WhatsApp 1 or published in admin settings once active."}
            </p>
          </div>
          {settings.whatsappGroupUrl ? (
            <Button
              asChild
              size="lg"
              className="shrink-0 bg-emerald-600 text-white hover:bg-emerald-700"
            >
              <a
                href={settings.whatsappGroupUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon className="h-5 w-5" />
                <span>Join Community</span>
              </a>
            </Button>
          ) : null}
        </div>
      </section>
    </div>
  );
}

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="max-w-3xl">
        <Badge variant="default">Contact SightLine Solutions</Badge>
        <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Direct Channels &amp; Enquiry Options
        </h1>
        <p className="mt-3 text-base leading-relaxed text-foreground-muted">
          Click any channel below to launch your email client, phone dialer,
          WhatsApp chat, or Instagram profile directly.
        </p>
      </div>

      <div className="mt-10">
        <Suspense
          fallback={<ContactChannelsGrid contact={DEFAULT_CONTACT_CONFIG} />}
        >
          <ContactContent />
        </Suspense>
      </div>

      <section className="mt-12 rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <h2 className="font-heading text-xl font-semibold text-foreground">
          Prefer Structured Forms?
        </h2>
        <p className="mt-2 text-sm text-foreground-muted">
          Submitting via our structured forms generates a tracking reference
          number and stores your request securely in our system.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/request-project">Request a Project</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/request-portfolio">Request a Portfolio Project</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/submit-idea">Submit an Idea</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/work-with-us">Work With Us</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
