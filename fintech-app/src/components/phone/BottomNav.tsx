import { CreditCard, House, LayoutGrid } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export type NavKey = "recipients" | "home" | "cards";

const items = [
  { key: "recipients", Icon: LayoutGrid, label: "Recipients" },
  { key: "home", Icon: House, label: "Home" },
  { key: "cards", Icon: CreditCard, label: "Cards" },
] as const;

/**
 * Frosted-glass floating tab bar. It lives in the app shell (not inside a screen)
 * so it stays put while pages slide, and the active pill glides between tabs.
 */
export function BottomNav({
  active,
  onNavigate,
}: {
  active: NavKey;
  onNavigate: (key: NavKey) => void;
}) {
  return (
    <motion.nav
      data-nav
      initial={{ y: 90, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 90, opacity: 0 }}
      transition={{ type: "spring", stiffness: 380, damping: 34 }}
      className="glass-nav fixed bottom-[calc(max(env(safe-area-inset-bottom),10px)+14px)] left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full p-1.5"
    >
      {items.map(({ key, Icon, label }) => {
        const on = active === key;
        return (
          <button
            key={key}
            data-nav-item={key}
            onClick={() => onNavigate(key)}
            aria-label={label}
            aria-current={on ? "page" : undefined}
            className="relative grid h-11 w-14 place-items-center rounded-full outline-none"
          >
            {on && (
              <motion.span
                layoutId="nav-pill"
                className="glass-nav-pill absolute inset-0 rounded-full"
                transition={{ type: "spring", stiffness: 520, damping: 38, mass: 0.8 }}
              />
            )}
            <Icon
              className={cn(
                "relative size-[19px] transition-colors duration-200",
                on ? "text-ink" : "text-white/70",
              )}
              strokeWidth={2.3}
            />
          </button>
        );
      })}
    </motion.nav>
  );
}
