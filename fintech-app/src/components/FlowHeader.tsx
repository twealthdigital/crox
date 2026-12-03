import { useContext, type ReactNode } from "react";
import { Bell, ChevronLeft } from "lucide-react";
import { DrawerContext } from "@/state/drawer";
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
  const { unread } = useStore();
  const { covering, openDrawer } = useContext(DrawerContext);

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
          onClick={() => openDrawer(!!hideBack)}
          style={{ visibility: covering ? "hidden" : undefined }}
          className="relative grid size-9 place-items-center rounded-full bg-white/10 outline-none transition-transform active:scale-90"
        >
          <Bell className="size-[18px] text-white/85" strokeWidth={2} />
          {unread > 0 && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-lime" />}
        </button>
      </div>
    </header>
  );
}
