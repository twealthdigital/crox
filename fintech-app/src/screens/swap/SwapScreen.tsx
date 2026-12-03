import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { ArrowUpDown, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CoinIcon } from "@/components/CoinIcon";
import { CurrencyMenu } from "@/components/CurrencyMenu";
import { FlowHeader } from "@/components/FlowHeader";
import { WhiteSheet } from "@/components/phone/WhiteSheet";
import { convert, rate, roundTo, symbol, type Cur } from "@/data/rates";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/screens/send/useCalculator";
import type { Draft } from "@/state/flow";
import { useStore } from "@/state/store";

type Props = {
  /** Currencies to start with, e.g. USD → BTC when the person tapped Buy on Bitcoin. */
  initialFrom?: Cur;
  initialTo?: Cur;
  onBack: () => void;
  onConfirm: (d: Extract<Draft, { kind: "swap" }>) => void;
};

type Side = "from" | "to";

/** Swap between any two currencies or coins. Tap either currency to pick a different one. */
export function SwapScreen({ initialFrom = "USD", initialTo = "EUR", onBack, onConfirm }: Props) {
  const { balance, wallets } = useStore();
  const [from, setFrom] = useState<Cur>(initialFrom);
  const [to, setTo] = useState<Cur>(initialTo);
  const [menu, setMenu] = useState<Side | null>(null);
  const [text, setText] = useState("");

  const balances: Record<Cur, number> = { ...wallets, USD: balance };
  const available = balances[from] ?? 0;
  const amount = parseFloat(text) || 0;
  const receive = roundTo(convert(amount, from, to), to);
  const over = amount > available;
  const ok = amount > 0 && !over && receive > 0;

  const flip = () => {
    setFrom(to);
    setTo(from);
  };

  const pick = (side: Side, code: Cur) => {
    // Choosing what's already on the other side just turns the pair around.
    if (code === (side === "from" ? to : from)) flip();
    else if (side === "from") setFrom(code);
    else setTo(code);
    setMenu(null);
  };

  const pill = (side: Side, cur: Cur) => {
    const open = menu === side;
    return (
      <button
        type="button"
        data-currency-button={side}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setMenu(open ? null : side)}
        className={cn(
          "flex shrink-0 items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3 text-[14px] font-semibold outline-none transition-colors active:scale-[0.97]",
          open ? "bg-white/20" : "bg-white/[0.12]",
        )}
      >
        <CoinIcon code={cur} className="size-7 text-[14px]" />
        {cur}
        <ChevronDown
          className={cn("size-3.5 text-white/60 transition-transform duration-300", open && "rotate-180")}
          strokeWidth={2.4}
        />
      </button>
    );
  };

  return (
    <div className="relative flex h-full w-full flex-col bg-ink text-white">
      <FlowHeader title="Swap" onBack={onBack} />

      <div className="relative z-20 shrink-0 px-5 pb-6 pt-2">
        <div className="relative">
          <div className="home-glass rounded-[24px] p-4 ring-1 ring-white/10">
            <div className="flex items-center justify-between text-[12px] text-white/55">
              <span>You pay</span>
              <span className="flex items-center gap-2">
                <span className={cn(over && "text-red-400")}>
                  {over ? "Insufficient balance" : `Balance ${symbol[from]}${formatNumber(available)}`}
                </span>
                {available > 0 && (
                  <button
                    type="button"
                    data-max
                    onClick={() => setText(String(available))}
                    className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white/80 outline-none active:scale-95"
                  >
                    Max
                  </button>
                )}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between gap-3">
              <input
                data-swap-amount
                value={text}
                inputMode="decimal"
                placeholder="0.00"
                onChange={(e) => {
                  const v = e.target.value.replace(/[^0-9.]/g, "");
                  if (v.split(".").length <= 2 && v.replace(".", "").length <= 12) setText(v);
                }}
                className="min-w-0 flex-1 bg-transparent text-[34px] font-bold tracking-tight tabular-nums outline-none placeholder:text-white/25"
              />
              {pill("from", from)}
            </div>
          </div>
          <AnimatePresence>
            {menu === "from" && (
              <CurrencyMenu key="from" selected={from} balances={balances} onPick={(c) => pick("from", c)} onClose={() => setMenu(null)} />
            )}
          </AnimatePresence>
        </div>

        <div className="relative z-10 -my-3.5 flex justify-center">
          <button
            aria-label="Flip currencies"
            data-flip
            onClick={flip}
            className="grid size-10 place-items-center rounded-full bg-lime text-ink outline-none ring-4 ring-ink transition-transform active:scale-90"
          >
            <ArrowUpDown className="size-[18px]" strokeWidth={2.6} />
          </button>
        </div>

        <div className="relative">
          <div className="home-glass rounded-[24px] p-4 ring-1 ring-white/10">
            <div className="text-[12px] text-white/55">You receive</div>
            <div className="mt-2 flex items-center justify-between gap-3">
              <span
                className={cn(
                  "min-w-0 flex-1 truncate text-[34px] font-bold tracking-tight tabular-nums",
                  amount > 0 ? "text-lime" : "text-white/25",
                )}
                data-swap-receive
              >
                {amount > 0 ? formatNumber(receive) : "0.00"}
              </span>
              {pill("to", to)}
            </div>
          </div>
          <AnimatePresence>
            {menu === "to" && (
              <CurrencyMenu key="to" selected={to} balances={balances} onPick={(c) => pick("to", c)} onClose={() => setMenu(null)} />
            )}
          </AnimatePresence>
        </div>

        <p className="mt-4 text-center text-[12px] text-white/45">
          1 {from} ≈ {formatNumber(rate(from, to))} {to} · Indicative rate
        </p>
      </div>

      <WhiteSheet>
        <div className="mt-auto px-6 pb-[calc(env(safe-area-inset-bottom)+24px)]">
          <Button
            data-confirm
            disabled={!ok}
            onClick={() => onConfirm({ kind: "swap", amount, from, to, receive, rate: rate(from, to) })}
            className="h-12 w-full text-[15px] active:scale-[0.98]"
          >
            Review swap
          </Button>
        </div>
      </WhiteSheet>
    </div>
  );
}
