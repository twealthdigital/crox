import { useMemo, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Plus } from "lucide-react";
import { CoinIcon } from "@/components/CoinIcon";
import { FlowHeader } from "@/components/FlowHeader";
import { PriceChart } from "@/components/PriceChart";
import { QrSheet } from "@/components/QrSheet";
import {
  coinById,
  compact,
  hoursPerPoint,
  performance,
  priceSeries,
  priceText,
  ranges,
  volumeBars,
  type Range,
} from "@/data/coins";
import { money } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useStore } from "@/state/store";

type Props = {
  coinId: string;
  onBack: () => void;
  onBuy: (symbol: string) => void;
  onSwap: (symbol: string) => void;
  onSend: () => void;
};

function ago(hours: number) {
  if (hours < 0.5) return "Now";
  if (hours < 1) return `${Math.round(hours * 60)}m ago`;
  if (hours < 48) return `${Math.round(hours)}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

const pct = (n: number) => `${n >= 0 ? "+" : "−"}${Math.abs(n).toFixed(2)}%`;

function Action({ label, onClick, primary, children }: { label: string; onClick: () => void; primary?: boolean; children: ReactNode }) {
  return (
    <button onClick={onClick} data-coin-action={label.toLowerCase()} className="flex flex-1 flex-col items-center gap-2 outline-none active:scale-95">
      <span
        className={cn(
          "grid size-[54px] place-items-center rounded-full transition-transform",
          primary ? "bg-lime text-ink" : "bg-white/[0.12] text-white ring-1 ring-white/10",
        )}
      >
        {children}
      </span>
      <span className="text-[12px] font-semibold text-white/80">{label}</span>
    </button>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[18px] bg-neutral-50 px-4 py-3">
      <p className="text-[11px] font-medium text-neutral-400">{label}</p>
      <p className="mt-0.5 truncate text-[15px] font-semibold tabular-nums">{value}</p>
    </div>
  );
}

export function CoinScreen({ coinId, onBack, onBuy, onSwap, onSend }: Props) {
  const coin = coinById(coinId);
  const { wallets } = useStore();
  const [range, setRange] = useState<Range>("1D");
  const [scrub, setScrub] = useState<number | null>(null);
  const [receive, setReceive] = useState(false);

  const series = useMemo(() => (coin ? priceSeries(coin, range) : []), [coin, range]);
  const perf = useMemo(() => (coin ? performance(coin) : []), [coin]);
  const bars = useMemo(() => (coin ? volumeBars(coin) : []), [coin]);

  if (!coin) return null;

  const shown = scrub === null ? coin.price : series[scrub];
  const move = ((shown - series[0]) / series[0]) * 100;
  const held = wallets[coin.symbol] ?? 0;
  const label = scrub === null ? `Past ${range === "1D" ? "day" : range === "1W" ? "week" : range === "1M" ? "month" : "year"}` : ago((series.length - 1 - scrub) * hoursPerPoint[range]);

  return (
    <div className="home-bg relative flex h-full w-full flex-col overflow-hidden text-white">
      <FlowHeader title={coin.name} onBack={onBack} />

      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <section className="px-6 pt-2">
          <div className="flex items-center gap-3">
            <CoinIcon code={coin.symbol} className="size-11" />
            <div>
              <p className="text-[15px] font-semibold leading-tight">{coin.symbol}</p>
              <p className="text-[12px] text-white/50">Rank #{coin.rank}</p>
            </div>
          </div>

          <p className="mt-4 text-[40px] font-bold leading-none tracking-tight tabular-nums" data-coin-price>
            <span className="mr-1 text-[26px] font-semibold text-lime">$</span>
            {priceText(shown)}
          </p>
          <p className="mt-2 flex items-center gap-2 text-[13px] font-semibold tabular-nums">
            <span className={move >= 0 ? "text-lime" : "text-[#ff6b70]"}>{pct(move)}</span>
            <span className="font-medium text-white/45">{label}</span>
          </p>
        </section>

        <PriceChart data={series} onScrub={setScrub} className="mt-4 h-[180px] w-full" />

        <div className="mt-3 flex justify-center gap-1.5 px-6">
          {ranges.map((r) => (
            <button
              key={r}
              data-range={r}
              onClick={() => {
                setRange(r);
                setScrub(null);
              }}
              className={cn(
                "rounded-full px-4 py-1.5 text-[12px] font-semibold outline-none transition-colors",
                r === range ? "bg-white text-ink" : "text-white/55",
              )}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="mt-6 flex gap-2 px-6">
          <Action label="Buy" primary onClick={() => onBuy(coin.symbol)}>
            <Plus className="size-6" strokeWidth={2.6} />
          </Action>
          <Action label="Send" onClick={onSend}>
            <ArrowUpRight className="size-6" strokeWidth={2.4} />
          </Action>
          <Action label="Receive" onClick={() => setReceive(true)}>
            <ArrowDownLeft className="size-6" strokeWidth={2.4} />
          </Action>
          <Action label="Swap" onClick={() => onSwap(coin.symbol)}>
            <ArrowLeftRight className="size-6" strokeWidth={2.3} />
          </Action>
        </div>

        <div className="relative z-10 mt-7 min-h-[460px] rounded-t-[32px] bg-white px-5 pb-[calc(env(safe-area-inset-bottom)+40px)] pt-6 text-ink shadow-[0_-14px_44px_rgba(0,0,0,0.32)]">
          <div className="flex items-center justify-between rounded-[22px] bg-neutral-50 px-4 py-4">
            <div>
              <p className="text-[12px] font-medium text-neutral-400">Your {coin.symbol}</p>
              <p className="mt-0.5 text-[20px] font-bold tabular-nums" data-holdings>
                {held.toLocaleString("en-US", { maximumFractionDigits: coin.decimals })}
              </p>
            </div>
            <p className="text-[16px] font-semibold tabular-nums text-neutral-500">${money(held * coin.price)}</p>
          </div>

          <h3 className="mb-3 mt-7 text-[15px] font-semibold">Performance</h3>
          <div className="grid grid-cols-4 gap-2">
            {perf.map((p) => (
              <div key={p.range} className="rounded-[16px] bg-neutral-50 py-2.5 text-center">
                <p className="text-[11px] font-medium text-neutral-400">{p.range}</p>
                <p className={cn("mt-0.5 text-[13px] font-semibold tabular-nums", p.pct >= 0 ? "text-gain" : "text-red-500")}>
                  {pct(p.pct)}
                </p>
              </div>
            ))}
          </div>

          <h3 className="mb-3 mt-7 text-[15px] font-semibold">Market sentiment</h3>
          <div className="flex h-2.5 overflow-hidden rounded-full bg-red-100">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${coin.buyShare}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 24, delay: 0.2 }}
              className="h-full rounded-full bg-gain"
            />
          </div>
          <div className="mt-2 flex justify-between text-[12px] font-semibold tabular-nums">
            <span className="text-gain">{coin.buyShare}% buying</span>
            <span className="text-red-500">{100 - coin.buyShare}% selling</span>
          </div>

          <h3 className="mb-3 mt-7 text-[15px] font-semibold">Trading activity · 24h</h3>
          <div className="flex h-16 items-end gap-[3px]">
            {bars.map((b, i) => (
              <motion.span
                key={i}
                initial={{ height: 0 }}
                animate={{ height: `${b * 100}%` }}
                transition={{ type: "spring", stiffness: 160, damping: 20, delay: 0.1 + i * 0.015 }}
                className="flex-1 rounded-full bg-neutral-200 first:rounded-l-full last:bg-gain"
              />
            ))}
          </div>

          <h3 className="mb-3 mt-7 text-[15px] font-semibold">Statistics</h3>
          <div className="grid grid-cols-2 gap-2.5">
            <Stat label="Market cap" value={`$${compact(coin.marketCap)}`} />
            <Stat label="24h volume" value={`$${compact(coin.volume24h)}`} />
            <Stat label="24h high" value={`$${priceText(coin.high24h)}`} />
            <Stat label="24h low" value={`$${priceText(coin.low24h)}`} />
            <Stat label="All-time high" value={`$${priceText(coin.ath)}`} />
            <Stat label="Circulating supply" value={`${compact(coin.supply)} ${coin.symbol}`} />
          </div>

          <h3 className="mb-2 mt-7 text-[15px] font-semibold">About {coin.name}</h3>
          <p className="text-[14px] leading-relaxed text-neutral-500">{coin.about}</p>
          <p className="mt-6 text-center text-[11px] text-neutral-400">Prices and market figures are indicative.</p>
        </div>
      </div>

      <QrSheet
        open={receive}
        onClose={() => setReceive(false)}
        allowScan={false}
        label={`Receive ${coin.symbol}`}
        value={coin.address}
      />
    </div>
  );
}
