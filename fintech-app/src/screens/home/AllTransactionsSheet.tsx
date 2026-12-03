import { useEffect, useState } from "react";
import { motion, useDragControls } from "framer-motion";
import { Search, X } from "lucide-react";
import type { Transaction } from "@/data/transactions";
import { cn } from "@/lib/utils";
import { TxGroups } from "./TxGroups";

type Filter = "all" | "in" | "out";
const tabs: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "in", label: "Income" },
  { key: "out", label: "Spending" },
];

/** Full transaction history. Slides up over the home page; drag the header down to dismiss. */
export function AllTransactionsSheet({
  transactions,
  onClose,
}: {
  transactions: Transaction[];
  onClose: () => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const controls = useDragControls();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const q = query.trim().toLowerCase();
  const list = transactions.filter(
    (t) =>
      (filter === "all" || (filter === "in" ? t.amount > 0 : t.amount < 0)) &&
      (!q || t.name.toLowerCase().includes(q)),
  );

  return (
    <div className="absolute inset-0 z-50 flex items-end" role="dialog" aria-label="All transactions">
      <motion.div
        className="absolute inset-0 bg-black/60"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        data-all-transactions
        drag="y"
        dragControls={controls}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.6 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 110 || info.velocity.y > 600) onClose();
        }}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 380, damping: 40 }}
        className="relative flex h-[90%] w-full flex-col rounded-t-[32px] bg-sheet text-ink shadow-[0_-18px_50px_rgba(0,0,0,0.4)]"
      >
        <div className="shrink-0 touch-none px-5 pb-3 pt-2.5" onPointerDown={(e) => controls.start(e)}>
          <div className="mx-auto h-1 w-10 rounded-full bg-neutral-300/80" />
          <div className="mt-4 flex items-center justify-between">
            <h2 className="text-[19px] font-bold">All transactions</h2>
            <button
              aria-label="Close"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onClose}
              className="grid size-8 place-items-center rounded-full bg-white text-neutral-500 shadow-[0_1px_0_rgba(16,24,20,0.06)] outline-none active:scale-95"
            >
              <X className="size-4" strokeWidth={2.4} />
            </button>
          </div>
        </div>

        <div className="shrink-0 px-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-neutral-400" strokeWidth={2.2} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search transactions"
              className="h-10 w-full rounded-full bg-white pl-10 pr-4 text-[14px] outline-none shadow-[0_1px_0_rgba(16,24,20,0.04)]"
            />
          </div>
          <div className="mt-3 flex gap-2">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setFilter(t.key)}
                className={cn(
                  "h-8 rounded-full px-4 text-[13px] font-semibold outline-none transition-colors",
                  filter === t.key ? "bg-[#12261d] text-white" : "bg-white text-neutral-500",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pb-[calc(env(safe-area-inset-bottom)+28px)]">
          {list.length === 0 ? (
            <p className="py-12 text-center text-[13px] text-neutral-400">No transactions</p>
          ) : (
            <TxGroups list={list} />
          )}
        </div>
      </motion.div>
    </div>
  );
}
