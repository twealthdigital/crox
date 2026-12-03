import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** White page panel (not a dismissible sheet, so no drag handle). Runs to the bottom edge of the screen. */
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
        "relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden rounded-t-[32px] pt-3.5 bg-white text-ink shadow-[0_-14px_44px_rgba(0,0,0,0.32)]",
        className,
      )}
    >
      {children}
    </div>
  );
}
