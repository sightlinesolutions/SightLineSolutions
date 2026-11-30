import { cn } from "@/lib/utils";

interface SightLineLogoProps {
  className?: string;
  showTagline?: boolean;
}

export function SightLineLogo({
  className,
  showTagline = false,
}: SightLineLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#06B6D4] text-white shadow-sm ring-1 ring-white/20"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <path
            d="M4 12.5C6.5 8 9.5 6 12 6s5.5 2 8 6.5C17.5 17 14.5 19 12 19s-5.5-2-8-6.5Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12.5" r="2.6" fill="currentColor" />
        </svg>
      </span>
      <span className="flex flex-col leading-none whitespace-nowrap">
        <span className="font-heading text-base font-bold tracking-tight text-foreground sm:text-lg whitespace-nowrap">
          SightLine{" "}
          <span className="text-primary">Solutions</span>
        </span>
        {showTagline ? (
          <span className="mt-0.5 text-[11px] font-medium tracking-wide text-foreground-muted">
            Empowering Student Innovation
          </span>
        ) : null}
      </span>
    </span>
  );
}
