import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, ChevronLeft, X } from "lucide-react";
import { NotificationsPanel } from "@/screens/home/NotificationsPanel";
import { useStore } from "@/state/store";

/**
 * Header for every step of a transfer: a back arrow that returns to wherever the person came from,
 * the step title, and the notifications bell (opens the same drawer as the home page).
 */
export function FlowHeader({
  title,
  onBack,
  hideBack,
  action,
}: {
  title: string;
  onBack: () => void;
  hideBack?: boolean;
  /** An extra round button that sits beside the bell. */
  action?: ReactNode;
}) {
  const { transactions, unread, clearUnread } = useStore();
  const [open, setOpen] = useState(false);
  const [newCount, setNewCount] = useState(0);

  const toggle = () => {
    if (!open) {
      setNewCount(unread);
      clearUnread();
    }
    setOpen((o) => !o);
  };

  return (
    <header className="relative z-[60] flex shrink-0 items-center justify-between px-5 pb-3 pt-[calc(env(safe-area-inset-top)+16px)] text-white">
      {hideBack ? (
        <span className="size-9" />
      ) : (
        <button
          aria-label="Back"
          data-back
          onClick={onBack}
          className="grid size-9 place-items-center rounded-full bg-white/10 outline-none transition-transform active:scale-90"
        >
          <ChevronLeft className="size-5" strokeWidth={2.3} />
        </button>
      )}

      {/* Centred on the screen whatever sits at either end */}
      <h1 className="pointer-events-none absolute inset-x-0 bottom-3 grid h-9 place-items-center text-[16px] font-semibold tracking-tight">
        {title}
      </h1>

      <div className="relative z-[70] flex items-center gap-2">
        {action}
        <button
          aria-label={open ? "Close notifications" : "Notifications"}
          data-bell
          onClick={toggle}
          className="relative grid size-9 place-items-center rounded-full bg-white/10 outline-none transition-transform active:scale-90"
        >
          {open ? (
            <X className="size-[18px] text-white/85" strokeWidth={2.2} />
          ) : (
            <Bell className="size-[18px] text-white/85" strokeWidth={2} />
          )}
          {!open && unread > 0 && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-lime" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-40 overflow-hidden">
            <motion.button
              aria-label="Close notifications"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={toggle}
              className="absolute inset-0 bg-black/40 outline-none"
            />
            <NotificationsPanel transactions={transactions} newCount={newCount} onClose={toggle} />
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
