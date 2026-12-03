import { ArrowLeft, Bell, ListFilter, Search } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { StatusBar } from "@/components/phone/StatusBar";
import { WhiteSheet } from "@/components/phone/WhiteSheet";
import { BottomNav, type NavKey } from "@/components/phone/BottomNav";
import { balance, transactions } from "@/data/transactions";
import { currentUser, recipients } from "@/data/people";
import { cn } from "@/lib/utils";
import { TxLogo } from "./TxLogo";
import "./home.css";

type Props = {
  onSend: () => void;
  onNavigate: (key: NavKey) => void;
};

export function HomeScreen({ onSend, onNavigate }: Props) {
  return (
    <div className="home-bg relative h-full w-full text-white">
      <StatusBar />

      <header className="absolute inset-x-0 top-[66px] flex items-center justify-between px-6">
        <Avatar className="size-9">
          <AvatarImage src={currentUser.avatar} />
          <AvatarFallback>FA</AvatarFallback>
        </Avatar>
        <Bell className="size-5 text-white/70" strokeWidth={2} />
      </header>

      <section className="absolute left-6 top-[132px]">
        <p className="text-[13px] font-medium text-white/50">Total balance</p>
        <p className="mt-1 flex items-baseline gap-1.5" data-balance>
          <span className="text-[30px] font-semibold">$</span>
          <span className="text-[46px] font-bold leading-none tracking-tight">
            {balance.whole}
          </span>
          <span className="text-[22px] font-semibold text-white/45">{balance.cents}</span>
        </p>
        <div className="mt-4 flex gap-2">
          <Button
            data-action="send"
            variant="light"
            size="pill"
            className="gap-2 pl-1.5 pr-4"
            onClick={onSend}
          >
            <span className="grid size-6 place-items-center rounded-full bg-ink text-white">
              <ArrowLeft className="size-3.5" strokeWidth={2.6} />
            </span>
            Send
          </Button>
          <Button variant="glass" size="pill" className="bg-white/[0.12]">
            Request
          </Button>
        </div>
      </section>

      <div className="absolute right-0 top-[120px] h-[150px] w-[64px]" aria-hidden>
        <span className="home-strip" style={{ right: 38, background: "var(--color-card-yellow)" }} />
        <span className="home-strip" style={{ right: 20, top: 6, height: "96%", background: "var(--color-card-mint)" }} />
        <span className="home-strip" style={{ right: 0, top: 12, height: "92%", background: "var(--color-card-blue)" }} />
      </div>

      <section
        data-spending
        className="absolute inset-x-5 top-[306px] flex h-[70px] items-center justify-between rounded-2xl bg-white/[0.07] px-4 backdrop-blur"
      >
        <div>
          <p className="text-[13px] font-medium text-white/50">Spending</p>
          <p className="text-[19px] font-bold">{balance.spending}</p>
        </div>
        <div className="flex -space-x-2">
          <TxLogo kind="threads" className="size-8 ring-2 ring-[#1a1f25]" />
          <TxLogo kind="orange" className="size-8 ring-2 ring-[#1a1f25]" />
          <TxLogo kind="apple" className="size-8 bg-white text-black ring-2 ring-[#1a1f25]" />
          <Avatar className="size-8 ring-2 ring-[#1a1f25]">
            <AvatarImage src={recipients[1].avatar} />
            <AvatarFallback>+2</AvatarFallback>
          </Avatar>
        </div>
      </section>

      <WhiteSheet className="top-[420px] bottom-0">
        <div className="flex items-center justify-between px-5 pb-2 pt-4 text-neutral-400">
          <ListFilter className="size-4" strokeWidth={2.2} />
          <h3 className="text-[15px] font-semibold text-ink">Transactions</h3>
          <Search className="size-4" strokeWidth={2.2} />
        </div>
        <ul>
          {transactions.map((t) => (
            <li key={t.id} className="flex items-center gap-3 px-5 py-[11px]">
              <TxLogo kind={t.kind} />
              <span className="flex-1 text-[15px] font-semibold">{t.name}</span>
              <span
                className={cn(
                  "text-[14px] font-medium",
                  t.positive ? "text-emerald-500" : "text-ink",
                )}
              >
                {t.amount}
              </span>
            </li>
          ))}
        </ul>
      </WhiteSheet>

      <BottomNav active="home" onNavigate={onNavigate} />
    </div>
  );
}
