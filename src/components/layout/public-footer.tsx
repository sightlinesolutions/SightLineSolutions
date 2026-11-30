import { Mail, Phone } from "lucide-react";
import Link from "next/link";
import { SightLineLogo } from "@/components/brand/sightline-logo";
import {
  InstagramIcon,
  WhatsAppIcon,
} from "@/components/icons/brand-icons";
import type { BusinessContactConfig } from "@/lib/constants/contact";
import { buildWhatsAppUrl } from "@/lib/whatsapp/builder";
import { CurrentYear } from "./current-year";

export function PublicFooter({ contact }: { contact: BusinessContactConfig }) {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <SightLineLogo showTagline />
            <p className="text-sm font-medium text-primary">
              {contact.motto}
            </p>
            <p className="text-sm leading-relaxed text-foreground-muted">
              Technical mentorship, academic &amp; research project builds,
              documentation, presentations, and viva guidance across AI/ML,
              Data Science, Computer Vision, Web/Mobile, Cyber Security, IoT,
              Embedded Systems, and ECE.
            </p>
          </div>

          <div>
            <h2 className="font-heading text-sm font-semibold text-foreground">
              Explore
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-foreground-muted">
              <li>
                <Link href="/about" className="hover:text-primary">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-primary">
                  Services &amp; Domains
                </Link>
              </li>
              <li>
                <Link href="/portfolio" className="hover:text-primary">
                  Portfolio
                </Link>
              </li>
              <li>
                <Link href="/request-portfolio" className="hover:text-primary">
                  Request a Listed Project
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-heading text-sm font-semibold text-foreground">
              Collaborate
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-foreground-muted">
              <li>
                <Link href="/request-project" className="hover:text-primary">
                  Request a Project
                </Link>
              </li>
              <li>
                <Link href="/submit-idea" className="hover:text-primary">
                  Submit an Idea
                </Link>
              </li>
              <li>
                <Link href="/work-with-us" className="hover:text-primary">
                  Work With Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-primary">
                  Contact Us
                </Link>
              </li>
              {contact.whatsappGroupUrl ? (
                <li>
                  <a
                    href={contact.whatsappGroupUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-emerald-600 hover:underline dark:text-emerald-400"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>Join WhatsApp Community</span>
                  </a>
                </li>
              ) : null}
            </ul>
          </div>

          <div>
            <h2 className="font-heading text-sm font-semibold text-foreground">
              Direct Channels
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-foreground-muted">
              <li>
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex items-center gap-2 hover:text-primary"
                >
                  <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>{contact.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={contact.callPhoneHref}
                  className="inline-flex items-center gap-2 hover:text-primary"
                >
                  <Phone className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
                  <span>Call: {contact.callPhoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl(contact.whatsappPrimaryDigits)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-primary"
                >
                  <WhatsAppIcon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>WhatsApp 1: {contact.whatsappPrimaryDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl(contact.whatsappSecondaryDigits)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-primary"
                >
                  <WhatsAppIcon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>WhatsApp 2: {contact.whatsappSecondaryDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-primary"
                >
                  <InstagramIcon className="h-4 w-4 text-pink-600 dark:text-pink-400" />
                  <span>{contact.instagramHandle}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 text-xs text-foreground-muted sm:flex-row sm:items-center">
          <p>
            © <CurrentYear /> {contact.brandName}. {contact.tagline}.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy" className="hover:text-foreground">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-foreground">
              Terms of Service
            </Link>
            <Link
              href="/admin/login"
              className="text-foreground-muted hover:text-foreground"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
