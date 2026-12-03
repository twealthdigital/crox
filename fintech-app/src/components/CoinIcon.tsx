import { currencyInfo } from "@/data/rates";
import { cn } from "@/lib/utils";

/** Round badge for any currency or coin: its brand colour with its glyph in the middle. */
export function CoinIcon({ code, className }: { code: string; className?: string }) {
  const c = currencyInfo(code);
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full text-[18px] font-bold leading-none text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-6px_10px_rgba(0,0,0,0.16)]",
        className,
      )}
      style={{ background: c.color }}
    >
      {c.glyph}
    </span>
  );
}
