import { CreditCard, Settings, Snowflake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBar } from "@/components/phone/StatusBar";
import { BottomNav, type NavKey } from "@/components/phone/BottomNav";
import { bankCards } from "@/data/cards";
import "./cards.css";

export function CardsScreen({ onNavigate }: { onNavigate: (key: NavKey) => void }) {
  return (
    <div className="cards-bg relative h-full w-full text-white">
      <StatusBar />

      <header className="absolute inset-x-0 top-[62px] flex items-center justify-between px-6">
        <h1 className="text-[26px] font-semibold tracking-tight">Cards</h1>
        <Button variant="light" size="sm" className="h-7 text-[11px]">
          Order a card
        </Button>
      </header>

      <div className="absolute inset-x-5 top-[116px] flex flex-col gap-4">
        {bankCards.map((c) => (
          <article
            key={c.id}
            data-bank-card={c.id}
            className="bank-card"
            style={{ background: c.bg, boxShadow: `0 24px 40px -18px ${c.glow}` }}
          >
            <div className="relative flex items-start justify-between p-4 text-[13px] font-medium text-black/45">
              <span>Digital card</span>
              <span>···· {c.last4}</span>
            </div>
            <div className="absolute inset-x-4 bottom-4 flex items-end justify-between">
              <div className="flex gap-2">
                {[Snowflake, CreditCard, Settings].map((Icon, i) => (
                  <span
                    key={i}
                    className="grid size-9 place-items-center rounded-full bg-black/55 text-white"
                  >
                    <Icon className="size-4" strokeWidth={2.3} />
                  </span>
                ))}
              </div>
              <div className="bank-toggle">
                <span />
              </div>
            </div>
          </article>
        ))}
      </div>

      <BottomNav active="cards" onNavigate={onNavigate} />
    </div>
  );
}
