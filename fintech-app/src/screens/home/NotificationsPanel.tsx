import { useEffect } from "react";
import { motion } from "framer-motion";
import { FileText, ShieldCheck, type LucideIcon } from "lucide-react";
import type { Transaction } from "@/data/transactions";
import { txAmount } from "@/lib/format";
import { cn } from "@/lib/utils";
import { TxLogo } from "./TxLogo";

type Item = {
  id: string;
  title: string;
  sub: string;
  tx?: Transaction;
  Icon?: LucideIcon;
};

function describe(t: Transaction): Item {
  const who = t.name.replace(" (request)", "");
  const sub = t.day ?? "Today";
  if (t.kind === "swap") return { id: t.id, tx: t, title: t.name, sub };
  if (t.pending) return { id: t.id, tx: t, title: `Request sent to ${who}`, sub: `${sub} · Waiting for approval` };
  if (t.kind === "person")
    return { id: t.id, tx: t, title: t.amount < 0 ? `You sent money to ${who}` : `${who} sent you money`, sub };
  return { id: t.id, tx: t, title: t.amount < 0 ? `Payment to ${who}` : `Money in from ${who}`, sub };
}

const extras: Item[] = [
  { id: "x1", title: "New sign-in on your iPhone", sub: "Last week", Icon: ShieldCheck },
  { id: "x2", title: "Your monthly statement is ready", sub: "Last week", Icon: FileText },
];

/**
 * Right-hand drawer, 90% of the screen wide. The home page is pushed off to the left by the parent,
 * so only a thin strip of it remains. Items drop in from just under the pinned header.
 */
export function NotificationsPanel({
  transactions,
  newCount,
  onClose,
}: {
  transactions: Transaction[];
  newCount: number;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const items = [...transactions.slice(0, 6).map(describe), ...extras];
  const fresh = items.slice(0, Math.min(newCount, 6));
  const earlier = items.slice(fresh.length);

  let n = 0;
  const row = (it: Item, isNew: boolean) => (
    <motion.li
      key={it.id}
      initial={{ opacity: 0, y: -22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30, delay: 0.14 + n++ * 0.05 }}
      className={cn(
        "flex items-center gap-3.5 rounded-[20px] px-4 py-3.5",
        isNew ? "bg-white/[0.12]" : "bg-white/[0.06]",
      )}
    >
      {it.tx ? (
        <TxLogo kind={it.tx.kind} avatar={it.tx.avatar} name={it.tx.name} />
      ) : (
        it.Icon && (
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/10 text-white/80">
            <it.Icon className="size-[18px]" strokeWidth={2.1} />
          </span>
        )
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-semibold">{it.title}</p>
        <p className="mt-0.5 truncate text-[12px] text-white/45">{it.sub}</p>
      </div>
      {it.tx && (
        <span className={cn("text-[13px] font-semibold tabular-nums", it.tx.amount > 0 ? "text-[#8fd9a2]" : "text-white/85")}>
          {txAmount(it.tx.amount)}
        </span>
      )}
    </motion.li>
  );

  return (
    <motion.aside
      data-notifications
      aria-label="Notifications"
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", stiffness: 320, damping: 38 }}
      className="notif-panel absolute inset-y-0 right-0 z-50 flex w-[90%] flex-col rounded-l-[32px] text-white"
    >
      {/* Room for the pinned avatar and bell */}
      <div className="h-[calc(env(safe-area-inset-top)+16px+36px)] shrink-0" />
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pb-[calc(env(safe-area-inset-bottom)+32px)] pt-5">
        <motion.div
          initial={{ opacity: 0, y: -22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30, delay: 0.1 }}
        >
          <h2 className="text-[26px] font-bold tracking-tight">Notifications</h2>
          <p className="mt-1 text-[13px] text-white/50">
            {fresh.length > 0 ? `${fresh.length} new` : "You're all caught up"}
          </p>
        </motion.div>

        {fresh.length > 0 && (
          <>
            <p className="mb-2.5 mt-6 text-[12px] font-semibold uppercase tracking-wider text-white/40">New</p>
            <ul className="space-y-2">{fresh.map((it) => row(it, true))}</ul>
          </>
        )}
        <p className="mb-2.5 mt-6 text-[12px] font-semibold uppercase tracking-wider text-white/40">Earlier</p>
        <ul className="space-y-2">{earlier.map((it) => row(it, false))}</ul>
      </div>
    </motion.aside>
  );
}
