import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, X } from "lucide-react";
import { NotificationsPanel } from "@/screens/home/NotificationsPanel";
import { useStore } from "@/state/store";

export const DRAWER_SPRING = { type: "spring", stiffness: 320, damping: 38 } as const;

/**
 * Notifications drawer for every page that uses FlowHeader. It lives in the app shell, outside the
 * page that slides away, so its close buttons always receive the tap.
 */
export function FlowDrawer({
  open,
  hideBack,
  newCount,
  onClose,
  onGone,
}: {
  open: boolean;
  hideBack: boolean;
  newCount: number;
  onClose: () => void;
  onGone: () => void;
}) {
  const { transactions } = useStore();
  const shift = (document.querySelector(".app")?.clientWidth ?? 390) * 0.1;
  const round = "grid size-9 place-items-center rounded-full bg-white/10 outline-none";

  return (
    <AnimatePresence onExitComplete={onGone}>
      {open && (
        <motion.button
          key="strip"
          aria-label="Close notifications"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: "none" }}
          onClick={onClose}
          className="absolute inset-y-0 left-0 z-40 w-[10%] bg-black/30 outline-none"
        />
      )}
      {open && <NotificationsPanel key="panel" transactions={transactions} newCount={newCount} onClose={onClose} />}
      {/* Pinned back + close: they stay put while the page slides, like the home page */}
      {open && (
        <motion.div
          key="pinned"
          exit={{ opacity: 1, transition: { duration: 0.4 } }}
          className="pointer-events-none absolute inset-x-0 top-0 z-[80] flex items-center justify-between px-5 pt-[calc(env(safe-area-inset-top)+16px)] text-white"
        >
          {hideBack ? (
            <span className="size-9" />
          ) : (
            <motion.button
              type="button"
              aria-label="Close notifications"
              initial={{ x: 0, y: 0 }}
              animate={{ x: shift, y: -5 }}
              exit={{ x: 0, y: 0, pointerEvents: "none" }}
              transition={DRAWER_SPRING}
              onClick={onClose}
              className={`pointer-events-auto ${round}`}
            >
              <ChevronLeft className="size-5" strokeWidth={2.3} />
            </motion.button>
          )}
          <motion.button
            type="button"
            aria-label="Close notifications"
            data-bell-close
            initial={{ y: 0 }}
            animate={{ y: -5 }}
            exit={{ y: 0, pointerEvents: "none" }}
            transition={DRAWER_SPRING}
            onClick={onClose}
            className={`pointer-events-auto relative ${round} after:absolute after:-inset-2.5`}
          >
            <X className="size-[18px] text-white/85" strokeWidth={2.2} />
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
