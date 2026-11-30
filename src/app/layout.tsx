import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { getSiteUrl } from "@/lib/env";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "SightLine Solutions — Empowering Student Innovation",
    template: "%s | SightLine Solutions",
  },
  description:
    "SightLine Solutions delivers technical guidance and custom student projects across AI/ML, Deep Learning, Data Science, Computer Vision, Web & Mobile Software, Cyber Security, IoT, Embedded Systems, and ECE.",
  openGraph: {
    type: "website",
    siteName: "SightLine Solutions",
    title: "SightLine Solutions — Empowering Student Innovation",
    description:
      "Learn. Build. Innovate. Academic, mini, main/final-year, IEEE, and research project guidance across software, AI/ML, cyber security, and embedded/IoT systems.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${poppins.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
