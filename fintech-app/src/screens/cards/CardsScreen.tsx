import { useEffect, useState } from "react";
import { CreditCard, Settings, Snowflake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BottomSheet } from "@/components/BottomSheet";
import { useStore } from "@/state/store";
import { cn } from "@/lib/utils";
import "./cards.css";

function Switch({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className={cn("relative h-7 w-[46px] rounded-full transition-colors", on ? "bg-ink" : "bg-neutral-300")}
    >
      <span
        className={cn(
          "absolute top-[3px] size-[22px] rounded-full bg-white transition-all",
          on ? "left-[21px]" : "left-[3px]",
        )}
      />
    </button>
  );
}

export function CardsScreen({ focusId }: { focusId?: string | null }) {
  const { cards, updateCard, orderCard } = useStore();
  const [editing, setEditing] = useState<string | null>(null);
  const editCard = cards.find((c) => c.id === editing);

  // Arriving from a home-screen card: scroll that card into view once the page has slid in.
  useEffect(() => {
    if (!focusId) return;
    const t = window.setTimeout(() => {
      document
        .querySelector(`[data-bank-card="${focusId}"]`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 380);
    return () => window.clearTimeout(t);
  }, [focusId]);

  return (
    <div className="cards-bg relative flex h-full w-full flex-col text-white">
      <header className="flex shrink-0 items-center justify-between px-6 pb-4 pt-[calc(env(safe-area-inset-top)+16px)]">
        <h1 className="text-[26px] font-semibold tracking-tight">Cards</h1>
        <Button
          variant="light"
          size="sm"
          className="h-7 text-[11px]"
          disabled={cards.length >= 6}
          onClick={orderCard}
        >
          Order a card
        </Button>
      </header>

      <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pb-32">
        {cards.map((c) => (
          <article
            key={c.id}
            data-bank-card={c.id}
            className={cn("bank-card shrink-0 transition-opacity", c.frozen && "opacity-60", focusId === c.id && "bank-card-focus")}
            style={{ background: c.bg, boxShadow: `0 24px 40px -18px ${c.glow}` }}
          >
            <div className="relative flex items-start justify-between p-4 text-[13px] font-medium text-black/45">
              <span>{c.frozen ? "Frozen" : "Digital card"}</span>
              <span>{c.revealed ? c.number : `···· ${c.last4}`}</span>
            </div>
            <div className="absolute inset-x-4 bottom-4 flex items-end justify-between">
              <div className="flex gap-2">
                <button
                  aria-label="Freeze card"
                  onClick={() => updateCard(c.id, { frozen: !c.frozen })}
                  className={cn(
                    "grid size-9 place-items-center rounded-full text-white",
                    c.frozen ? "bg-sky-500" : "bg-black/55",
                  )}
                >
                  <Snowflake className="size-4" strokeWidth={2.3} />
                </button>
                <button
                  aria-label="Show card number"
                  onClick={() => updateCard(c.id, { revealed: !c.revealed })}
                  className={cn(
                    "grid size-9 place-items-center rounded-full text-white",
                    c.revealed ? "bg-black" : "bg-black/55",
                  )}
                >
                  <CreditCard className="size-4" strokeWidth={2.3} />
                </button>
                <button
                  aria-label="Card settings"
                  onClick={() => setEditing(c.id)}
                  className="grid size-9 place-items-center rounded-full bg-black/55 text-white"
                >
                  <Settings className="size-4" strokeWidth={2.3} />
                </button>
              </div>
              <button
                role="switch"
                aria-checked={!c.frozen}
                aria-label="Card active"
                onClick={() => updateCard(c.id, { frozen: !c.frozen })}
                className="bank-toggle"
              >
                <span style={{ left: c.frozen ? 3 : 21 }} className="transition-all" />
              </button>
            </div>
          </article>
        ))}
      </div>

      <BottomSheet open={!!editCard} onClose={() => setEditing(null)} title={`Card ···· ${editCard?.last4 ?? ""}`}>
        {editCard && (
          <div className="flex flex-col gap-4 pb-2">
            <div className="flex items-center justify-between text-[15px] font-medium">
              Online payments
              <Switch on={editCard.online} onChange={(v) => updateCard(editCard.id, { online: v })} />
            </div>
            <div className="flex items-center justify-between text-[15px] font-medium">
              Contactless
              <Switch on={editCard.contactless} onChange={(v) => updateCard(editCard.id, { contactless: v })} />
            </div>
            <Button className="mt-2 h-11" onClick={() => setEditing(null)}>
              Done
            </Button>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
