import { Suspense } from "react";
import { PublicFooter } from "@/components/layout/public-footer";
import { PublicHeader } from "@/components/layout/public-header";
import { DEFAULT_CONTACT_CONFIG } from "@/lib/constants/contact";
import { getSiteSettings } from "@/server/services/settings";

async function DynamicHeader() {
  const settings = await getSiteSettings();
  return <PublicHeader whatsappGroupUrl={settings.whatsappGroupUrl} />;
}

async function DynamicFooter() {
  const settings = await getSiteSettings();
  return <PublicFooter contact={settings} />;
}

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-primary-fill focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <Suspense
        fallback={
          <PublicHeader
            whatsappGroupUrl={DEFAULT_CONTACT_CONFIG.whatsappGroupUrl}
          />
        }
      >
        <DynamicHeader />
      </Suspense>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <Suspense fallback={<PublicFooter contact={DEFAULT_CONTACT_CONFIG} />}>
        <DynamicFooter />
      </Suspense>
    </div>
  );
}
