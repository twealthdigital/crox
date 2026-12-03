import { CreditCard, House, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";

export type NavKey = "recipients" | "home" | "cards";

const items = [
  { key: "recipients", Icon: LayoutGrid },
  { key: "home", Icon: House },
  { key: "cards", Icon: CreditCard },
] as const;

export function BottomNav({
  active,
  onNavigate,
}: {
  active: NavKey;
  onNavigate: (key: NavKey) => void;
}) {
  return (
    <nav
      data-nav
      className="fixed bottom-[calc(env(safe-area-inset-bottom)+20px)] left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full bg-black p-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.45)] ring-1 ring-white/10"
    >
      {items.map(({ key, Icon }) => (
        <button
          key={key}
          data-nav-item={key}
          onClick={() => onNavigate(key)}
          className={cn(
            "grid h-10 w-[52px] place-items-center rounded-full transition-colors",
            active === key ? "bg-white text-black" : "text-white/55",
          )}
          aria-label={key}
        >
          <Icon className="size-[18px]" strokeWidth={2.4} />
        </button>
      ))}
    </nav>
  );
}
