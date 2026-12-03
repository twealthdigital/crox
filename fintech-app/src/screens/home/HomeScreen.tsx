import { useMemo, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { ArrowDownLeft, ArrowUpRight, Bell, ListFilter, Plus, Search, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CardPeek } from "./CardPeek";
import { currentUser, type Recipient } from "@/data/people";
import { seedSpending, weeklySpend } from "@/data/transactions";
import { money, txAmount } from "@/lib/format";
import { useStore } from "@/state/store";
import { cn } from "@/lib/utils";
import { TxLogo } from "./TxLogo";
import "./home.css";

type Props = {
  onSend: () => void;
  onRequest: () => void;
  onOpenCard: (id: string) => void;
  onPickRecipient: (r: Recipient) => void;
};

type Filter = "all" | "in" | "out";
const filterLabel: Record<Filter, string> = { all: "Transactions", in: "Income", out: "Spending" };
const nextFilter: Record<Filter, Filter> = { all: "in", in: "out", out: "all" };

// Last 7 days, oldest first, ending today.
const weekLabels = Array.from({ length: 7 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() - (6 - i));
  return d.toLocaleDateString("en-US", { weekday: "narrow" });
});

export function HomeScreen({ onSend, onRequest, onOpenCard, onPickRecipient }: Props) {
  const { balance, spending, transactions, recipients, cards, unread, clearUnread } = useStore();
  const [filter, setFilter] = useState<Filter>("all");
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [bell, setBell] = useState(false);
  const [compact, setCompact] = useState(false);

  const scroller = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll({ container: scroller });
  useMotionValueEvent(scrollY, "change", (v) => setCompact(v > 150));

  // Hero drifts up slower than the page and softens; the compact bar fades in as it leaves.
  const heroY = useTransform(scrollY, [0, 320], [0, 70]);
  const heroOpacity = useTransform(scrollY, [0, 240], [1, 0.1]);
  const heroScale = useTransform(scrollY, [0, 320], [1, 0.96]);
  const barOpacity = useTransform(scrollY, [120, 180], [0, 1]);
  const barY = useTransform(scrollY, [120, 180], [-14, 0]);

  const [whole, cents] = money(balance).split(".");
  const q = query.trim().toLowerCase();
  const list = transactions.filter(
    (t) =>
      (filter === "all" || (filter === "in" ? t.amount > 0 : t.amount < 0)) &&
      (!q || t.name.toLowerCase().includes(q)),
  );

  const groups = useMemo(() => {
    const out: { day: string; items: typeof list }[] = [];
    for (const t of list) {
      const day = t.day ?? "Today";
      const g = out.find((x) => x.day === day);
      if (g) g.items.push(t);
      else out.push({ day, items: [t] });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactions, filter, q]);

  // New sends today show up on today's bar.
  const bars = weeklySpend.map((v, i) => (i === 6 ? v + (spending - seedSpending) : v));
  const peak = Math.max(...bars);

  return (
    <div className="home-bg relative h-full w-full overflow-hidden text-white">
      {/* Compact balance bar: appears once the hero has scrolled away */}
      <motion.div
        aria-hidden={!compact}
        style={{ opacity: barOpacity, y: barY, pointerEvents: compact ? "auto" : "none" }}
        className="home-topbar absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 pb-3 pt-[calc(env(safe-area-inset-top)+10px)]"
      >
        <div>
          <p className="text-[11px] font-medium text-white/50">Total balance</p>
          <p className="text-[20px] font-bold leading-tight tabular-nums">${money(balance)}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="light"
            tabIndex={compact ? 0 : -1}
            className="h-9 gap-1.5 bg-lime px-4 text-[13px] text-ink hover:bg-lime/90 active:scale-[0.96]"
            onClick={onSend}
          >
            <ArrowUpRight className="size-4" strokeWidth={2.6} />
            Send
          </Button>
          <Button
            variant="glass"
            tabIndex={compact ? 0 : -1}
            className="h-9 gap-1.5 bg-white/[0.12] px-4 text-[13px] active:scale-[0.96]"
            onClick={onRequest}
          >
            <ArrowDownLeft className="size-4" strokeWidth={2.4} />
            Request
          </Button>
        </div>
      </motion.div>

      {bell && (
        <div className="absolute right-5 top-[calc(env(safe-area-inset-top)+58px)] z-30 w-[260px] rounded-2xl bg-white p-3 text-ink shadow-xl">
          <p className="mb-2 text-[12px] font-semibold text-neutral-400">Recent activity</p>
          {transactions.slice(0, 3).map((t) => (
            <p key={t.id} className="flex justify-between py-1 text-[13px] font-medium">
              <span className="truncate pr-2">{t.name}</span>
              <span className={t.amount > 0 ? "text-gain" : ""}>{txAmount(t.amount)}</span>
            </p>
          ))}
        </div>
      )}

      <div ref={scroller} className="no-scrollbar h-full overflow-y-auto overscroll-contain">
        <motion.div style={{ y: heroY, opacity: heroOpacity, scale: heroScale }} className="origin-top">
          <header className="flex items-center justify-between px-6 pt-[calc(env(safe-area-inset-top)+16px)]">
            <Avatar className="size-9">
              <AvatarImage src={currentUser.avatar} />
              <AvatarFallback>FA</AvatarFallback>
            </Avatar>
            <button
              aria-label="Notifications"
              className="relative p-1 outline-none"
              onClick={() => {
                setBell((b) => !b);
                clearUnread();
              }}
            >
              <Bell className="size-5 text-white/70" strokeWidth={2} />
              {unread > 0 && <span className="absolute right-0.5 top-0.5 size-2 rounded-full bg-lime" />}
            </button>
          </header>

          <section className="relative mt-6 px-6">
            <p className="text-[13px] font-medium tracking-wide text-white/60">Total balance</p>
            <p className="mt-1 flex items-baseline gap-1.5" data-balance style={{ fontVariantNumeric: "tabular-nums" }}>
              <span className="text-[30px] font-semibold text-lime">$</span>
              <span className="text-[46px] font-bold leading-none tracking-tight">{whole}</span>
              <span className="text-[22px] font-semibold text-white/45">.{cents}</span>
            </p>
            <div className="mt-5 flex gap-2.5">
              <Button
                data-action="send"
                variant="light"
                size="pill"
                className="h-11 gap-2.5 bg-lime pl-1.5 pr-5 text-[14px] text-ink hover:bg-lime/90 active:scale-[0.97]"
                onClick={onSend}
              >
                <span className="grid size-8 place-items-center rounded-full bg-ink text-lime">
                  <ArrowUpRight className="size-4" strokeWidth={2.6} />
                </span>
                Send
              </Button>
              <Button
                variant="glass"
                size="pill"
                className="h-11 gap-2 bg-white/[0.12] px-5 text-[14px] ring-1 ring-white/10 active:scale-[0.97]"
                onClick={onRequest}
              >
                <ArrowDownLeft className="size-4" strokeWidth={2.4} />
                Request
              </Button>
            </div>

            <CardPeek cards={cards} onOpen={onOpenCard} />
          </section>

          <section
            data-spending
            className="home-glass relative z-10 mx-5 mt-5 flex h-[72px] items-center justify-between rounded-[22px] px-4 ring-1 ring-white/10"
          >
            <div>
              <p className="text-[13px] font-medium text-white/55">Spending</p>
              <p className="text-[19px] font-bold">${spending.toLocaleString("en-US")}</p>
            </div>
            <div className="flex -space-x-2">
              <TxLogo kind="threads" className="size-8 ring-2 ring-[#162026]" />
              <TxLogo kind="orange" className="size-8 ring-2 ring-[#162026]" />
              <TxLogo kind="apple" className="size-8 bg-white text-black ring-2 ring-[#162026]" />
              <Avatar className="size-8 ring-2 ring-[#162026]">
                <AvatarImage src={recipients[1]?.avatar} />
                <AvatarFallback>+2</AvatarFallback>
              </Avatar>
            </div>
          </section>
        </motion.div>

        {/* Sheet: part of the page, so it scrolls up with everything else */}
        <div
          data-sheet
          className="home-sheet relative z-10 mt-6 min-h-[calc(100%-90px)] rounded-t-[32px] px-4 pb-[calc(env(safe-area-inset-bottom)+128px)] pt-2.5 text-ink"
        >
          <div className="mx-auto h-1 w-10 rounded-full bg-neutral-300/80" />

          {/* Send again */}
          <div className="mt-5 flex items-center justify-between px-1">
            <h3 className="text-[15px] font-semibold">Send again</h3>
            <button className="text-[13px] font-semibold text-neutral-500 outline-none" onClick={onSend}>
              See all
            </button>
          </div>
          <div className="no-scrollbar -mx-4 mt-3 flex gap-4 overflow-x-auto px-5 pb-1">
            <button className="flex shrink-0 flex-col items-center gap-1.5 outline-none" onClick={onSend}>
              <span className="grid size-14 place-items-center rounded-full border-[1.5px] border-dashed border-neutral-400 text-neutral-500">
                <Plus className="size-5" strokeWidth={2.2} />
              </span>
              <span className="text-[12px] font-medium text-neutral-500">New</span>
            </button>
            {recipients.map((r) => (
              <button
                key={r.id}
                className="flex shrink-0 flex-col items-center gap-1.5 outline-none active:scale-95"
                onClick={() => onPickRecipient(r)}
              >
                <Avatar className="size-14 ring-2 ring-white shadow-[0_6px_16px_-8px_rgba(16,24,20,0.5)]">
                  <AvatarImage src={r.avatar} />
                  <AvatarFallback>{r.name[0]}</AvatarFallback>
                </Avatar>
                <span className="max-w-14 truncate text-[12px] font-medium">{r.name}</span>
              </button>
            ))}
          </div>

          {/* This week */}
          <section className="surface mt-5 p-4">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[13px] font-medium text-neutral-500">This week</p>
                <p className="text-[24px] font-bold leading-tight tabular-nums">${spending.toLocaleString("en-US")}</p>
              </div>
              <p className="pb-1 text-[12px] font-medium text-neutral-400">Spent, last 7 days</p>
            </div>
            <div className="mt-4 flex h-[84px] items-end gap-2">
              {bars.map((v, i) => (
                <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(8, (v / peak) * 100)}%` }}
                    transition={{ type: "spring", stiffness: 160, damping: 20, delay: 0.25 + i * 0.04 }}
                    className={cn("w-full rounded-full", i === 6 ? "bg-lime" : "bg-neutral-200")}
                    style={{ minHeight: 6 }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              {weekLabels.map((l, i) => (
                <span
                  key={i}
                  className={cn(
                    "flex-1 text-center text-[11px] font-semibold",
                    i === 6 ? "text-ink" : "text-neutral-400",
                  )}
                >
                  {l}
                </span>
              ))}
            </div>
          </section>

          {/* Transactions */}
          <div className="mt-6 flex items-center justify-between px-1 text-neutral-400">
            <h3 className="text-[15px] font-semibold text-ink">{filterLabel[filter]}</h3>
            <div className="flex items-center gap-1">
              <button
                aria-label="Filter"
                className={cn("p-1.5 outline-none", filter !== "all" && "text-ink")}
                onClick={() => setFilter(nextFilter[filter])}
              >
                <ListFilter className="size-4" strokeWidth={2.2} />
              </button>
              <button
                aria-label="Search"
                className="p-1.5 outline-none"
                onClick={() => {
                  setSearching((s) => !s);
                  setQuery("");
                }}
              >
                {searching ? <X className="size-4" strokeWidth={2.2} /> : <Search className="size-4" strokeWidth={2.2} />}
              </button>
            </div>
          </div>
          {searching && (
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search transactions"
              className="mt-2 h-10 w-full rounded-full bg-white px-4 text-[14px] text-ink shadow-[0_1px_0_rgba(16,24,20,0.04)] outline-none"
            />
          )}

          {groups.length === 0 && (
            <p className="py-10 text-center text-[13px] text-neutral-400">No transactions</p>
          )}
          {groups.map((g) => (
            <div key={g.day}>
              <p className="mb-2 mt-4 px-1 text-[12px] font-semibold uppercase tracking-wider text-neutral-400">
                {g.day}
              </p>
              <ul className="surface divide-y divide-neutral-100 overflow-hidden">
                {g.items.map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center gap-3.5 px-4 py-3 transition-colors active:bg-neutral-50"
                  >
                    <TxLogo kind={t.kind} avatar={t.avatar} name={t.name} />
                    <span className="flex-1 truncate text-[15px] font-semibold">{t.name}</span>
                    <span
                      className={cn(
                        "text-[14px] font-semibold tabular-nums",
                        t.pending ? "text-neutral-400" : t.amount > 0 ? "text-gain" : "text-ink",
                      )}
                    >
                      {t.pending ? "Pending " : ""}
                      {txAmount(t.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
