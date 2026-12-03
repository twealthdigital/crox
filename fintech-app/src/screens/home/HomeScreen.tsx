import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { ArrowDownLeft, ArrowLeftRight, ArrowRight, ArrowUpRight, Bell, Plus, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CardPeek } from "./CardPeek";
import { currentUser, type Recipient } from "@/data/people";
import { seedSpending, weeklySpend } from "@/data/transactions";
import { money, txAmount } from "@/lib/format";
import { useStore } from "@/state/store";
import { cn } from "@/lib/utils";
import { TxLogo } from "./TxLogo";
import { TxGroups } from "./TxGroups";
import { AllTransactionsSheet } from "./AllTransactionsSheet";
import { MoreSections } from "./MoreSections";
import { NotificationsPanel } from "./NotificationsPanel";
import "./home.css";

type Props = {
  onSend: () => void;
  onRequest: () => void;
  onSwap: () => void;
  onOpenCard: (id: string) => void;
  onPickRecipient: (r: Recipient) => void;
  /** Tells the shell when a full-screen sheet is open so it can hide the tab bar. */
  onOverlay?: (open: boolean) => void;
};

// Last 7 days, oldest first, ending today.
const weekLabels = Array.from({ length: 7 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() - (6 - i));
  return d.toLocaleDateString("en-US", { weekday: "narrow" });
});

export function HomeScreen({ onSend, onRequest, onSwap, onOpenCard, onPickRecipient, onOverlay }: Props) {
  const { balance, spending, transactions, recipients, cards, unread, clearUnread } = useStore();
  const [showAll, setShowAll] = useState(false);
  const [notif, setNotif] = useState(false);
  const [newCount, setNewCount] = useState(0);
  const [shift, setShift] = useState(0);
  const [headerLive, setHeaderLive] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    onOverlay?.(showAll || notif);
  }, [showAll, notif, onOverlay]);
  useEffect(() => () => onOverlay?.(false), [onOverlay]);

  const scroller = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll({ container: scroller });
  useMotionValueEvent(scrollY, "change", (v) => {
    setCompact(v > 150);
    setHeaderLive(v < 70);
  });
  const headerFade = useTransform(scrollY, [0, 90], [1, 0]);

  const toggleNotifs = () => {
    if (!notif) {
      setNewCount(unread);
      clearUnread();
      setShift((root.current?.clientWidth ?? 390) * 0.1);
      scroller.current?.scrollTo({ top: 0, behavior: "smooth" });
    }
    setNotif((n) => !n);
  };
  const drawer = { type: "spring", stiffness: 320, damping: 38 } as const;

  // Hero drifts up slower than the page and softens; the compact bar fades in as it leaves.
  const heroY = useTransform(scrollY, [0, 320], [0, 70]);
  const heroOpacity = useTransform(scrollY, [0, 240], [1, 0.1]);
  const heroScale = useTransform(scrollY, [0, 320], [1, 0.96]);
  const barOpacity = useTransform(scrollY, [120, 180], [0, 1]);
  const barY = useTransform(scrollY, [120, 180], [-14, 0]);

  const [whole, cents] = money(balance).split(".");
  const preview = transactions.slice(0, 4);

  // New sends today show up on today's bar.
  const bars = weeklySpend.map((v, i) => (i === 6 ? v + (spending - seedSpending) : v));
  const peak = Math.max(...bars);

  return (
    <div ref={root} className="home-bg relative h-full w-full overflow-hidden text-white">
      {/* Pinned avatar + bell: they stay put while the page slides, and lift a touch when the drawer opens */}
      <motion.header
        style={{ opacity: headerFade, pointerEvents: headerLive || notif ? "auto" : "none" }}
        className="absolute inset-x-0 top-0 z-[60] flex items-center justify-between px-6 pt-[calc(env(safe-area-inset-top)+16px)]"
      >
        <motion.div animate={{ x: notif ? shift : 0, y: notif ? -5 : 0 }} transition={drawer}>
          <Avatar className="size-9">
            <AvatarImage src={currentUser.avatar} />
            <AvatarFallback>FA</AvatarFallback>
          </Avatar>
        </motion.div>
        <motion.button
          aria-label={notif ? "Close notifications" : "Notifications"}
          animate={{ y: notif ? -5 : 0 }}
          transition={drawer}
          className="relative p-1 outline-none"
          onClick={toggleNotifs}
        >
          {notif ? (
            <X className="size-5 text-white/80" strokeWidth={2.2} />
          ) : (
            <Bell className="size-5 text-white/70" strokeWidth={2} />
          )}
          {!notif && unread > 0 && <span className="absolute right-0.5 top-0.5 size-2 rounded-full bg-lime" />}
        </motion.button>
      </motion.header>

      {/* The whole page slides left so only a 10% strip of it stays visible */}
      <motion.div
        className={cn("absolute inset-0", notif && "pointer-events-none")}
        animate={{ x: notif ? "-90%" : 0 }}
        transition={drawer}
      >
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
          <button
            aria-label="Swap"
            tabIndex={compact ? 0 : -1}
            className="grid size-9 place-items-center rounded-full text-white outline-none active:scale-90"
            onClick={onSwap}
          >
            <ArrowLeftRight className="size-5" strokeWidth={2.2} />
          </button>
        </div>
      </motion.div>

      <div
        ref={scroller}
        className={cn("no-scrollbar h-full overscroll-contain", notif ? "overflow-hidden" : "overflow-y-auto")}
      >
        <motion.div style={{ y: heroY, opacity: heroOpacity, scale: heroScale }} className="origin-top">
          <div className="h-[calc(env(safe-area-inset-top)+16px+36px)]" />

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
              <button
                aria-label="Swap"
                data-action="swap"
                className="grid size-11 place-items-center rounded-full text-white outline-none transition-transform active:scale-90"
                onClick={onSwap}
              >
                <ArrowLeftRight className="size-[22px]" strokeWidth={2.2} />
              </button>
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
          className="home-sheet relative z-10 mt-6 rounded-[32px] px-4 pb-6 pt-6 text-ink"
        >
          {/* Send again */}
          <div className="flex items-center justify-between px-1">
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
                    className={cn("w-full rounded-full", i === 6 ? "bg-lime" : "bg-[#12261d]")}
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

          {/* Transactions: a short preview, the rest lives in the sheet */}
          <div className="mt-6 flex items-center justify-between px-1">
            <h3 className="text-[15px] font-semibold">Transactions</h3>
            <button className="text-[13px] font-semibold text-neutral-500 outline-none" onClick={() => setShowAll(true)}>
              See all
            </button>
          </div>
          <TxGroups list={preview} />
          <button
            data-show-all
            onClick={() => setShowAll(true)}
            className="surface mt-3 flex h-12 w-full items-center justify-between px-4 text-[14px] font-semibold outline-none transition-transform active:scale-[0.98]"
          >
            Show all transactions
            <span className="grid size-7 place-items-center rounded-full bg-[#12261d] text-lime">
              <ArrowRight className="size-4" strokeWidth={2.4} />
            </span>
          </button>
        </div>

        <MoreSections spending={spending} />
      </div>

      </motion.div>

      <AnimatePresence>
        {notif && (
          <>
            <motion.button
              aria-label="Close notifications"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={toggleNotifs}
              className="absolute inset-y-0 left-0 z-40 w-[10%] bg-black/30 outline-none"
            />
            <NotificationsPanel transactions={transactions} newCount={newCount} onClose={toggleNotifs} />
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAll && <AllTransactionsSheet transactions={transactions} onClose={() => setShowAll(false)} />}
      </AnimatePresence>
    </div>
  );
}
