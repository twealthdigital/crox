import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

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
        "relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-t-[30px] bg-white text-ink shadow-[0_-12px_40px_rgba(0,0,0,0.28)]",
        className,
      )}
    >
      <div className="mx-auto mt-2 h-1 w-9 shrink-0 rounded-full bg-neutral-200" />
      {children}
    </div>
  );
}
