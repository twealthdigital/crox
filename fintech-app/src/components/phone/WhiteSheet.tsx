import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** White bottom sheet. Runs all the way to the bottom edge of the screen. */
export function WhiteSheet({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      data-sheet
      className={cn(
        "relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden rounded-t-[32px] bg-white text-ink shadow-[0_-14px_44px_rgba(0,0,0,0.32)]",
        className,
      )}
    >
      <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-neutral-200" />
      {children}
    </div>
  );
}
