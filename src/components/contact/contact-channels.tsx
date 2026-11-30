import { ArrowUpRight, Mail, Phone } from "lucide-react";
import {
  InstagramIcon,
  WhatsAppIcon,
} from "@/components/icons/brand-icons";
import type { BusinessContactConfig } from "@/lib/constants/contact";
import { buildWhatsAppUrl } from "@/lib/whatsapp/builder";
import { CopyButton } from "./copy-button";

export function ContactChannelsGrid({
  contact,
  compact = false,
}: {
  contact: BusinessContactConfig;
  compact?: boolean;
}) {
  const whatsapp1Url = buildWhatsAppUrl(
    contact.whatsappPrimaryDigits,
    "Hello SightLine Solutions, I would like to discuss a project.",
  );
  const whatsapp2Url = buildWhatsAppUrl(
    contact.whatsappSecondaryDigits,
    "Hello SightLine Solutions, I would like to connect with your team.",
  );

  const channels = [
    {
      id: "email",
      label: "Email",
      value: contact.email,
      helper: "Send requirements, attachments, or formal enquiries",
      href: `mailto:${contact.email}`,
      external: false,
      copyValue: contact.email,
      iconBg: "bg-primary/12 text-primary",
      icon: <Mail className="h-5 w-5" aria-hidden="true" />,
      cta: "Send Email",
    },
    {
      id: "call",
      label: "Call Us",
      value: contact.callPhoneDisplay,
      helper: "Direct mobile calling for quick project discussions",
      href: contact.callPhoneHref,
      external: false,
      copyValue: contact.callPhoneDisplay,
      iconBg: "bg-accent-soft text-accent-foreground",
      icon: <Phone className="h-5 w-5" aria-hidden="true" />,
      cta: "Call Now",
    },
    {
      id: "whatsapp-1",
      label: "WhatsApp 1 (Primary)",
      value: contact.whatsappPrimaryDisplay,
      helper: "Primary WhatsApp desk for project enquiries & updates",
      href: whatsapp1Url,
      external: true,
      copyValue: contact.whatsappPrimaryDisplay,
      iconBg: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
      icon: <WhatsAppIcon className="h-5 w-5" />,
      cta: "Chat on WhatsApp",
    },
    {
      id: "whatsapp-2",
      label: "WhatsApp 2 (Secondary)",
      value: contact.whatsappSecondaryDisplay,
      helper: "Alternate WhatsApp desk for support & follow-ups",
      href: whatsapp2Url,
      external: true,
      copyValue: contact.whatsappSecondaryDisplay,
      iconBg: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
      icon: <WhatsAppIcon className="h-5 w-5" />,
      cta: "Chat on WhatsApp",
    },
    {
      id: "instagram",
      label: "Instagram",
      value: contact.instagramHandle,
      helper: "Follow project updates and announcements on Instagram",
      href: contact.instagramUrl,
      external: true,
      copyValue: contact.instagramUrl,
      iconBg: "bg-pink-500/12 text-pink-600 dark:text-pink-400",
      icon: <InstagramIcon className="h-5 w-5" />,
      cta: "Open Instagram",
    },
  ];

  return (
    <div
      className={
        compact
          ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          : "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      }
    >
      {channels.map((channel) => (
        <div
          key={channel.id}
          className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <a
                href={channel.href}
                target={channel.external ? "_blank" : undefined}
                rel={channel.external ? "noopener noreferrer" : undefined}
                aria-label={`${channel.label}: ${channel.value}`}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${channel.iconBg}`}
              >
                {channel.icon}
              </a>
              <CopyButton value={channel.copyValue} label={channel.label} />
            </div>

            <a
              href={channel.href}
              target={channel.external ? "_blank" : undefined}
              rel={channel.external ? "noopener noreferrer" : undefined}
              className="mt-4 block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
                {channel.label}
              </p>
              <p className="mt-1 font-heading text-base font-semibold text-foreground group-hover:text-primary break-all">
                {channel.value}
              </p>
              {!compact ? (
                <p className="mt-1.5 text-sm text-foreground-muted">
                  {channel.helper}
                </p>
              ) : null}
            </a>
          </div>

          <a
            href={channel.href}
            target={channel.external ? "_blank" : undefined}
            rel={channel.external ? "noopener noreferrer" : undefined}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span>{channel.cta}</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      ))}
    </div>
  );
}
