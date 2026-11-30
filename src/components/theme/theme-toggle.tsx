"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, Laptop, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

function useIsMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useIsMounted();

  const activeTheme = mounted ? theme ?? "system" : "system";
  const isDark = mounted && resolvedTheme === "dark";

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label={`Change color theme (current: ${activeTheme})`}
          className={cn(
            "inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-sm font-medium text-foreground shadow-xs transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            className,
          )}
        >
          {isDark ? (
            <Moon className="h-4 w-4 text-accent" aria-hidden="true" />
          ) : (
            <Sun className="h-4 w-4 text-primary" aria-hidden="true" />
          )}
          <span className="hidden text-xs capitalize sm:inline">
            {activeTheme}
          </span>
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-[152px] rounded-xl border border-border bg-surface p-1.5 shadow-lg"
        >
          {[
            { value: "light", label: "Light", icon: Sun },
            { value: "dark", label: "Dark", icon: Moon },
            { value: "system", label: "System", icon: Laptop },
          ].map(({ value, label, icon: Icon }) => {
            const selected = activeTheme === value;
            return (
              <DropdownMenu.Item
                key={value}
                onSelect={() => setTheme(value)}
                className={cn(
                  "flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-sm text-foreground outline-none transition-colors focus:bg-surface-muted",
                  selected && "bg-surface-muted font-medium",
                )}
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-foreground-muted" aria-hidden="true" />
                  {label}
                </span>
                {selected ? (
                  <Check className="h-4 w-4 text-primary" aria-hidden="true" />
                ) : null}
              </DropdownMenu.Item>
            );
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
