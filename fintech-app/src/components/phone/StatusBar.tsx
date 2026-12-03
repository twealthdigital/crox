import { BatteryFull, Signal, Wifi } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatusBar({ dark = false }: { dark?: boolean }) {
  return (
    <div
      className={cn(
        "absolute inset-x-0 top-0 z-50 flex h-[54px] items-center justify-between px-[34px] pt-3 text-[15px] font-semibold",
        dark ? "text-ink" : "text-white",
      )}
    >
      <span>1:01</span>
      <span className="flex items-center gap-1.5">
        <Signal className="size-[15px]" strokeWidth={2.5} />
        <Wifi className="size-[15px]" strokeWidth={2.5} />
        <BatteryFull className="size-[22px]" strokeWidth={2} />
      </span>
    </div>
  );
}
