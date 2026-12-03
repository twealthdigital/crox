import type { DragControls } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * The little bar at the top of a real bottom sheet. Press and drag it down to dismiss.
 * Only use this on sheets that can actually close; page panels get no handle.
 */
export function SheetHandle({ controls, className }: { controls: DragControls; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("touch-none cursor-grab py-3 active:cursor-grabbing", className)}
      onPointerDown={(e) => controls.start(e)}
    >
      <div className="mx-auto h-1 w-10 rounded-full bg-neutral-300" />
    </div>
  );
}
