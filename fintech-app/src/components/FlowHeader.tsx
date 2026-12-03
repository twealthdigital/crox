import { useContext, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, ChevronLeft, X } from "lucide-react";
import { NotificationsPanel } from "@/screens/home/NotificationsPanel";
import { useStore } from "@/state/store";
import { PushContext } from "@/state/push";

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

  const push = useContext(PushContext);
  const [shift, setShift] = useState(0);
  const [covering, setCovering] = useState(false); // true until the drawer has fully gone
  const drawer = { type: "spring", stiffness: 320, damping: 38 } as const;

  const toggle = () => {
    if (!open) {
      setNewCount(unread);
      clearUnread();
      setShift((document.querySelector(".app")?.clientWidth ?? 390) * 0.1);
      setCovering(true);
    }
    push(!open);
    setOpen(!open);
  };

  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener("popstate", close);
    return () => {
      window.removeEventListener("popstate", close);
      push(false);
    };
  }, [push]);

  return (
    <header className="relative flex shrink-0 items-center justify-between px-5 pb-3 pt-[calc(env(safe-area-inset-top)+16px)] text-white">
      {hideBack ? (
        <span className="size-9" />
      ) : (
        <button
          aria-label="Back"
          data-back
          onClick={onBack}
          style={{ visibility: covering ? "hidden" : undefined }}
          className="grid size-9 place-items-center rounded-full bg-white/10 outline-none transition-transform active:scale-90"
        >
          <ChevronLeft className="size-5" strokeWidth={2.3} />
        </button>
      )}

      {/* Centred on the screen whatever sits at either end */}
      <h1 className="pointer-events-none absolute inset-x-0 bottom-3 grid h-9 place-items-center text-[16px] font-semibold tracking-tight">
        {title}
      </h1>

      <div className="flex items-center gap-2">
        {action}
        <button
          aria-label="Notifications"
          data-bell
          onClick={toggle}
          style={{ visibility: covering ? "hidden" : undefined }}
          className="relative grid size-9 place-items-center rounded-full bg-white/10 outline-none transition-transform active:scale-90"
        >
          <Bell className="size-[18px] text-white/85" strokeWidth={2} />
          {unread > 0 && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-lime" />}
        </button>
      </div>

      {createPortal(
        <AnimatePresence onExitComplete={() => setCovering(false)}>
          {open && (
            <motion.button
              key="strip"
              aria-label="Close notifications"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={toggle}
              className="absolute inset-y-0 left-0 z-40 w-[10%] bg-black/30 outline-none"
            />
          )}
          {open && <NotificationsPanel key="panel" transactions={transactions} newCount={newCount} onClose={toggle} />}
          {/* Pinned back + close: they stay put while the page slides, like the home page */}
          {open && (
            <motion.div
              key="pinned"
              exit={{ opacity: 1, transition: { duration: 0.4 } }}
              className="pointer-events-none absolute inset-x-0 top-0 z-[60] flex items-center justify-between px-5 pt-[calc(env(safe-area-inset-top)+16px)] text-white"
            >
              {hideBack ? (
                <span className="size-9" />
              ) : (
                <motion.button
                  aria-label="Close notifications"
                  initial={{ x: 0, y: 0 }}
                  animate={{ x: shift, y: -5 }}
                  exit={{ x: 0, y: 0 }}
                  transition={drawer}
                  onClick={toggle}
                  className="pointer-events-auto grid size-9 place-items-center rounded-full bg-white/10 outline-none"
                >
                  <ChevronLeft className="size-5" strokeWidth={2.3} />
                </motion.button>
              )}
              <motion.button
                aria-label="Close notifications"
                data-bell-close
                initial={{ y: 0 }}
                animate={{ y: -5 }}
                exit={{ y: 0 }}
                transition={drawer}
                onClick={toggle}
                className="pointer-events-auto grid size-9 place-items-center rounded-full bg-white/10 outline-none"
              >
                <X className="size-[18px] text-white/85" strokeWidth={2.2} />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>,
        document.querySelector(".app") ?? document.body,
      )}
    </header>
  );
}
