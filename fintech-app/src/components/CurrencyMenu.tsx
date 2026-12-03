import { useEffect } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { CoinIcon } from "@/components/CoinIcon";
import { currencies, symbol, type Cur } from "@/data/rates";
import { formatNumber } from "@/screens/send/useCalculator";
import { cn } from "@/lib/utils";

type Props = {
  selected: Cur;
  /** How much of each currency is held, for the right-hand figure. */
  balances: Record<Cur, number>;
  onPick: (code: Cur) => void;
  onClose: () => void;
};

/**
 * Dropdown that hangs under a currency button. Rows drop in one after another with the same
 * motion the notification list uses. Place it inside a `relative` parent.
 */
export function CurrencyMenu({ selected, balances, onPick, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  let n = 0;
  const row = (code: Cur, name: string) => {
    const on = code === selected;
    const held = balances[code] ?? 0;
    return (
      <motion.li
        key={code}
        initial={{ opacity: 0, y: -22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30, delay: 0.05 + n++ * 0.035 }}
      >
        <button
          type="button"
          data-currency={code}
          onClick={() => onPick(code)}
          className={cn(
            "flex w-full items-center gap-3 rounded-[16px] px-3 py-2.5 text-left outline-none transition-colors active:bg-white/15",
            on ? "bg-white/[0.12]" : "bg-white/[0.05]",
          )}
        >
          <CoinIcon code={code} className="size-9 text-[16px]" />
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] font-semibold leading-tight">{code}</span>
            <span className="block truncate text-[12px] text-white/45">{name}</span>
          </span>
          {held > 0 && (
            <span className="text-[12px] font-medium tabular-nums text-white/55">
              {symbol[code]}
              {formatNumber(held)}
            </span>
          )}
          {on && <Check className="size-4 shrink-0 text-lime" strokeWidth={3} />}
        </button>
      </motion.li>
    );
  };

  const fiat = currencies.filter((c) => c.kind === "fiat");
  const coins = currencies.filter((c) => c.kind === "coin");

  return (
    <>
      <motion.button
        aria-label="Close currency list"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-20 cursor-default bg-black/30 outline-none"
      />
      <motion.div
        role="listbox"
        data-currency-menu
        initial={{ opacity: 0, y: -10, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.96 }}
        transition={{ type: "spring", stiffness: 380, damping: 34 }}
        style={{ transformOrigin: "top right" }}
        className="absolute right-0 top-full z-30 mt-2 max-h-[340px] w-[min(300px,100%)] overflow-hidden rounded-[26px] border border-white/15 bg-[linear-gradient(180deg,#132a20_0%,#0d171b_60%,#0b1115_100%)] p-2 text-white shadow-[0_24px_60px_-12px_rgba(0,0,0,0.7)]"
      >
        <div className="no-scrollbar max-h-[324px] overflow-y-auto">
          <p className="px-3 pb-1.5 pt-2 text-[11px] font-semibold uppercase tracking-wider text-white/40">Currencies</p>
          <ul className="space-y-1.5">{fiat.map((c) => row(c.code, c.name))}</ul>
          <p className="px-3 pb-1.5 pt-4 text-[11px] font-semibold uppercase tracking-wider text-white/40">Coins</p>
          <ul className="space-y-1.5 pb-1">{coins.map((c) => row(c.code, c.name))}</ul>
        </div>
      </motion.div>
    </>
  );
}
