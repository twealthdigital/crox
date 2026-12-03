import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Bell, ListFilter, Search, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { WhiteSheet } from "@/components/phone/WhiteSheet";
import { CardPeek } from "./CardPeek";
import { currentUser } from "@/data/people";
import { money, txAmount } from "@/lib/format";
import { useStore } from "@/state/store";
import { cn } from "@/lib/utils";
import { TxLogo } from "./TxLogo";
import "./home.css";

type Props = {
  onSend: () => void;
  onRequest: () => void;
  onOpenCard: (id: string) => void;
};

type Filter = "all" | "in" | "out";
const filterLabel: Record<Filter, string> = { all: "Transactions", in: "Income", out: "Spending" };
const nextFilter: Record<Filter, Filter> = { all: "in", in: "out", out: "all" };

export function HomeScreen({ onSend, onRequest, onOpenCard }: Props) {
  const { balance, spending, transactions, recipients, cards, unread, clearUnread } = useStore();
  const [filter, setFilter] = useState<Filter>("all");
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [bell, setBell] = useState(false);

  const [whole, cents] = money(balance).split(".");
  const q = query.trim().toLowerCase();
  const list = transactions.filter(
    (t) =>
      (filter === "all" || (filter === "in" ? t.amount > 0 : t.amount < 0)) &&
      (!q || t.name.toLowerCase().includes(q)),
  );

  return (
    <div className="home-bg relative flex h-full w-full flex-col overflow-hidden text-white">
      <header className="flex shrink-0 items-center justify-between px-6 pt-[calc(env(safe-area-inset-top)+16px)]">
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
          {unread > 0 && (
            <span className="absolute right-0.5 top-0.5 size-2 rounded-full bg-lime" />
          )}
        </button>
      </header>

      {bell && (
        <div className="absolute right-5 top-[calc(env(safe-area-inset-top)+58px)] z-30 w-[260px] rounded-2xl bg-white p-3 text-ink shadow-xl">
          <p className="mb-2 text-[12px] font-semibold text-neutral-400">Recent activity</p>
          {transactions.slice(0, 3).map((t) => (
            <p key={t.id} className="flex justify-between py-1 text-[13px] font-medium">
              <span className="truncate pr-2">{t.name}</span>
              <span className={t.amount > 0 ? "text-emerald-500" : ""}>{txAmount(t.amount)}</span>
            </p>
          ))}
        </div>
      )}

      <section className="relative mt-6 shrink-0 px-6">
        <p className="text-[13px] font-medium tracking-wide text-white/55">Total balance</p>
        <p className="mt-1 flex items-baseline gap-1.5" data-balance style={{ fontVariantNumeric: "tabular-nums" }}>
          <span className="text-[30px] font-semibold">$</span>
          <span className="text-[46px] font-bold leading-none tracking-tight">{whole}</span>
          <span className="text-[22px] font-semibold text-white/45">.{cents}</span>
        </p>
        <div className="mt-5 flex gap-2.5">
          <Button
            data-action="send"
            variant="light"
            size="pill"
            className="h-11 gap-2.5 pl-1.5 pr-5 text-[14px] active:scale-[0.97]"
            onClick={onSend}
          >
            <span className="grid size-8 place-items-center rounded-full bg-ink text-white">
              <ArrowUpRight className="size-4" strokeWidth={2.6} />
            </span>
            Send
          </Button>
          <Button
            variant="glass"
            size="pill"
            className="h-11 gap-2 bg-white/[0.12] px-5 text-[14px] active:scale-[0.97]"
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
        className="home-glass relative z-10 mx-5 mt-5 flex h-[72px] shrink-0 items-center justify-between rounded-[22px] px-4 ring-1 ring-white/10"
      >
        <div>
          <p className="text-[13px] font-medium text-white/50">Spending</p>
          <p className="text-[19px] font-bold">${spending.toLocaleString("en-US")}</p>
        </div>
        <div className="flex -space-x-2">
          <TxLogo kind="threads" className="size-8 ring-2 ring-[#1a1f25]" />
          <TxLogo kind="orange" className="size-8 ring-2 ring-[#1a1f25]" />
          <TxLogo kind="apple" className="size-8 bg-white text-black ring-2 ring-[#1a1f25]" />
          <Avatar className="size-8 ring-2 ring-[#1a1f25]">
            <AvatarImage src={recipients[1]?.avatar} />
            <AvatarFallback>+2</AvatarFallback>
          </Avatar>
        </div>
      </section>

      <WhiteSheet className="mt-6">
        <div className="flex shrink-0 items-center justify-between px-5 pb-2 pt-4 text-neutral-400">
          <button
            aria-label="Filter"
            className={cn("p-1 outline-none", filter !== "all" && "text-ink")}
            onClick={() => setFilter(nextFilter[filter])}
          >
            <ListFilter className="size-4" strokeWidth={2.2} />
          </button>
          <h3 className="text-[15px] font-semibold text-ink">{filterLabel[filter]}</h3>
          <button
            aria-label="Search"
            className="p-1 outline-none"
            onClick={() => {
              setSearching((s) => !s);
              setQuery("");
            }}
          >
            {searching ? <X className="size-4" strokeWidth={2.2} /> : <Search className="size-4" strokeWidth={2.2} />}
          </button>
        </div>
        {searching && (
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search transactions"
            className="mx-5 mb-2 h-9 shrink-0 rounded-full bg-neutral-100 px-4 text-[13px] text-ink outline-none"
          />
        )}
        <ul className="no-scrollbar min-h-0 flex-1 overflow-y-auto pb-[calc(env(safe-area-inset-bottom)+110px)]">
          {list.length === 0 && (
            <li className="px-5 py-8 text-center text-[13px] text-neutral-400">No transactions</li>
          )}
          {list.map((t) => (
            <li key={t.id} className="mx-2 flex items-center gap-3.5 rounded-2xl px-3 py-[11px] transition-colors active:bg-neutral-100">
              <TxLogo kind={t.kind} avatar={t.avatar} name={t.name} />
              <span className="flex-1 truncate text-[15px] font-semibold">{t.name}</span>
              <span
                className={cn(
                  "text-[14px] font-semibold tabular-nums",
                  t.pending ? "text-neutral-400" : t.amount > 0 ? "text-emerald-500" : "text-ink",
                )}
              >
                {t.pending ? "Pending " : ""}
                {txAmount(t.amount)}
              </span>
            </li>
          ))}
        </ul>
      </WhiteSheet>

    </div>
  );
}
