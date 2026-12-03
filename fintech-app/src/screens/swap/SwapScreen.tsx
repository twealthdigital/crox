import { useState } from "react";
import { ArrowUpDown, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FlowHeader } from "@/components/FlowHeader";
import { WhiteSheet } from "@/components/phone/WhiteSheet";
import { convert, foreignList, rate, symbol, type Cur, type Foreign } from "@/data/rates";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/screens/send/useCalculator";
import type { Draft } from "@/state/flow";
import { useStore } from "@/state/store";

type Props = { onBack: () => void; onConfirm: (d: Extract<Draft, { kind: "swap" }>) => void };

/** Swap between dollars and one of your other currency wallets. */
export function SwapScreen({ onBack, onConfirm }: Props) {
  const { balance, wallets } = useStore();
  const [other, setOther] = useState<Foreign>("EUR");
  const [usdFirst, setUsdFirst] = useState(true);
  const [text, setText] = useState("");

  const from: Cur = usdFirst ? "USD" : other;
  const to: Cur = usdFirst ? other : "USD";
  const available = from === "USD" ? balance : wallets[from as Foreign];
  const amount = parseFloat(text) || 0;
  const receive = Math.round(convert(amount, from, to) * 100) / 100;
  const over = amount > available;
  const ok = amount > 0 && !over && receive > 0;

  const cycle = () => setOther((c) => foreignList[(foreignList.indexOf(c) + 1) % foreignList.length]);

  const pill = (cur: Cur, tappable: boolean) => (
    <button
      type="button"
      disabled={!tappable}
      onClick={tappable ? cycle : undefined}
      className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/[0.12] px-3.5 py-2 text-[14px] font-semibold outline-none disabled:opacity-100"
    >
      {cur}
      {tappable && <ChevronDown className="size-3.5 text-white/60" strokeWidth={2.4} />}
    </button>
  );

  return (
    <div className="relative flex h-full w-full flex-col bg-ink text-white">
      <FlowHeader title="Swap" onBack={onBack} />

      <div className="shrink-0 px-5 pb-6 pt-2">
        <div className="home-glass rounded-[24px] p-4 ring-1 ring-white/10">
          <div className="flex items-center justify-between text-[12px] text-white/55">
            <span>You pay</span>
            <span className={cn(over && "text-red-400")}>
              {over ? "Insufficient balance" : `Balance ${symbol[from]}${formatNumber(available)}`}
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
                if (v.split(".").length <= 2 && v.replace(".", "").length <= 9) setText(v);
              }}
              className="min-w-0 flex-1 bg-transparent text-[34px] font-bold tracking-tight tabular-nums outline-none placeholder:text-white/25"
            />
            {pill(from, from !== "USD")}
          </div>
        </div>

        <div className="relative z-10 -my-3.5 flex justify-center">
          <button
            aria-label="Flip currencies"
            data-flip
            onClick={() => setUsdFirst((v) => !v)}
            className="grid size-10 place-items-center rounded-full bg-lime text-ink outline-none ring-4 ring-ink transition-transform active:scale-90"
          >
            <ArrowUpDown className="size-[18px]" strokeWidth={2.6} />
          </button>
        </div>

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
            {pill(to, to !== "USD")}
          </div>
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
