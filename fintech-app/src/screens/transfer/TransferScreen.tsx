import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { QrCode, Search, X } from "lucide-react";
import { CoinIcon } from "@/components/CoinIcon";
import { FlowHeader } from "@/components/FlowHeader";
import { QrSheet } from "@/components/QrSheet";
import { Sparkline } from "@/components/Sparkline";
import { WhiteSheet } from "@/components/phone/WhiteSheet";
import { coins, priceSeries, priceText } from "@/data/coins";
import { currentUser, type Recipient } from "@/data/people";
import { cn } from "@/lib/utils";

type Props = {
  onOpenCoin: (id: string) => void;
  onScanned: (r: Recipient) => void;
  onBack: () => void;
};

/** The Transfer tab: search for a coin, pick it, and see everything about it. */
export function TransferScreen({ onOpenCoin, onScanned, onBack }: Props) {
  const [query, setQuery] = useState("");
  const [qr, setQr] = useState(false);

  const q = query.trim().toLowerCase();
  const list = useMemo(
    () => coins.filter((c) => !q || c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q)),
    [q],
  );
  // A small history per coin for the row sparklines.
  const lines = useMemo(() => Object.fromEntries(coins.map((c) => [c.id, priceSeries(c, "1W")])), []);

  const handle = `crox.app/@${currentUser.name.toLowerCase()}`;

  return (
    <div className="home-bg relative flex h-full w-full flex-col overflow-hidden text-white">
      <FlowHeader
        title="Transfer"
        onBack={onBack}
        action={
          <button
            aria-label="QR code"
            data-qr
            onClick={() => setQr(true)}
            className="grid size-9 place-items-center rounded-full bg-white/10 outline-none transition-transform active:scale-90"
          >
            <QrCode className="size-[18px] text-white/85" strokeWidth={2} />
          </button>
        }
      />

      <section className="shrink-0 px-5 pb-5 pt-2">
        <label className="flex h-12 items-center gap-3 rounded-full bg-white/[0.1] px-4 ring-1 ring-white/10 focus-within:bg-white/[0.14] focus-within:ring-white/25">
          <Search className="size-[18px] shrink-0 text-white/55" strokeWidth={2.2} />
          <input
            data-search
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search coins"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-white/40"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="grid size-6 place-items-center rounded-full bg-white/15 outline-none"
            >
              <X className="size-3.5" strokeWidth={2.6} />
            </button>
          )}
        </label>
      </section>

      <WhiteSheet>
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4 pb-28 pt-2">
          <p className="px-1 pb-2 text-[12px] font-semibold uppercase tracking-wider text-neutral-400">
            {q ? `${list.length} result${list.length === 1 ? "" : "s"}` : "Choose a coin"}
          </p>

          {list.length === 0 ? (
            <p className="py-14 text-center text-[13px] text-neutral-400">No coin matches “{query.trim()}”</p>
          ) : (
            <ul className="space-y-1">
              {list.map((c, i) => (
                <motion.li
                  key={c.id}
                  initial={{ opacity: 0, y: -16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30, delay: 0.06 + Math.min(i, 10) * 0.035 }}
                >
                  <button
                    data-coin={c.symbol}
                    onClick={() => onOpenCoin(c.id)}
                    className="flex w-full items-center gap-3.5 rounded-[18px] px-2 py-2.5 text-left outline-none transition-colors active:bg-neutral-100"
                  >
                    <CoinIcon code={c.symbol} className="size-11" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold">{c.name}</span>
                      <span className="block truncate text-[12px] text-neutral-400">
                        {c.holdings > 0 ? `${c.holdings.toLocaleString("en-US", { maximumFractionDigits: 6 })} ${c.symbol}` : c.symbol}
                      </span>
                    </span>
                    <Sparkline data={lines[c.id]} className="h-7 w-14 shrink-0" />
                    <span className="w-[86px] shrink-0 text-right">
                      <span className="block text-[14px] font-semibold tabular-nums">${priceText(c.price)}</span>
                      <span
                        className={cn(
                          "block text-[12px] font-semibold tabular-nums",
                          c.change24h >= 0 ? "text-gain" : "text-red-500",
                        )}
                      >
                        {c.change24h >= 0 ? "+" : "−"}
                        {Math.abs(c.change24h).toFixed(2)}%
                      </span>
                    </span>
                  </button>
                </motion.li>
              ))}
            </ul>
          )}
        </div>
      </WhiteSheet>

      <QrSheet open={qr} onClose={() => setQr(false)} label="Your QR code" value={handle} onScanned={onScanned} />
    </div>
  );
}
