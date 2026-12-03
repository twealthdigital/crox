import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { CROX_BAR1, CROX_BAR2, CROX_BG, CROX_C, CROX_LIME, CroxLoader } from "@/components/CroxLoader";
import { cn } from "@/lib/utils";

const THUMB = 56;
const PAD = 4;
const GREEN = "#22b573";
const DONE_AT = 0.85;
const LOADING_MS = 1500;

type Props = {
  label: string;
  /** When false the button is greyed out and can't be dragged. `label` should say why. */
  enabled: boolean;
  onConfirm: () => void;
};

/**
 * Press the round button and drag it across to confirm. While you drag, the button turns green,
 * the C fades out and the X swells to fill the button (clipped to it). Let go past the end and
 * the whole bar turns green with a white Crox loader until the next page takes over.
 */
export function HoldToConfirm({ label, enabled, onConfirm }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const maxMv = useMotionValue(1);
  const [max, setMax] = useState(0);
  const [phase, setPhase] = useState<"idle" | "loading">("idle");

  useLayoutEffect(() => {
    const measure = () => {
      const w = track.current?.clientWidth ?? 0;
      const m = Math.max(0, w - THUMB - PAD * 2);
      setMax(m);
      maxMv.set(Math.max(1, m));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    return () => ro.disconnect();
  }, [maxMv]);

  const timer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const p = useTransform([x, maxMv], ([v, m]: number[]) => Math.min(1, Math.max(0, v / m)));
  const thumbBg = useTransform(p, [0, 0.55], [CROX_BG, GREEN]);
  const xFill = useTransform(p, [0, 0.55], [CROX_LIME, "#ffffff"]);
  const cOpacity = useTransform(p, [0, 0.4], [1, 0]);
  const cScale = useTransform(p, [0, 0.4], [1, 0.5]);
  const xScale = useTransform(p, [0, 1], [1, 6.5]);
  const fillWidth = useTransform(x, (v) => v + PAD + THUMB);
  // Hidden until the button actually moves, so there's no green halo around it at rest.
  const fillOpacity = useTransform(x, [0, 6], [0, 1]);
  const labelOpacity = useTransform(p, [0, 0.45], [1, 0]);
  const labelShift = useTransform(p, [0, 1], [0, 28]);

  const finish = () => {
    if (phase === "loading") return;
    animate(x, max, { type: "spring", stiffness: 420, damping: 38 });
    setPhase("loading");
    timer.current = window.setTimeout(onConfirm, LOADING_MS);
  };

  const release = () => {
    if (x.get() >= max * DONE_AT) finish();
    else animate(x, 0, { type: "spring", stiffness: 420, damping: 32 });
  };

  const live = enabled && phase === "idle";

  return (
    <div
      ref={track}
      data-confirm-track
      className={cn(
        "relative h-16 w-full select-none overflow-hidden rounded-full bg-neutral-200/90 ring-1 ring-black/5 transition-opacity",
        !enabled && "opacity-55",
      )}
    >
      <motion.div
        aria-hidden
        className="absolute inset-y-0 left-0 rounded-full"
        style={{ width: fillWidth, opacity: fillOpacity, background: "rgba(34,181,115,0.3)" }}
      />

      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0 flex items-center justify-center pl-12 text-[16px] font-semibold text-neutral-600"
        style={{ opacity: labelOpacity, x: labelShift }}
      >
        {label}
      </motion.span>

      <motion.div
        role="button"
        tabIndex={live ? 0 : -1}
        aria-label={label}
        aria-disabled={!live}
        data-confirm-thumb
        drag={live ? "x" : false}
        dragConstraints={{ left: 0, right: max }}
        dragElastic={0}
        dragMomentum={false}
        whileTap={live ? { scale: 0.94 } : undefined}
        onDragEnd={release}
        onKeyDown={(e) => {
          if (live && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            finish();
          }
        }}
        style={{ x, background: thumbBg, width: THUMB, height: THUMB, top: PAD, left: PAD, touchAction: "none" }}
        className={cn(
          "absolute z-10 grid place-items-center overflow-hidden rounded-full shadow-[0_6px_16px_-6px_rgba(0,0,0,0.5)] outline-none",
          live ? "cursor-grab active:cursor-grabbing" : "cursor-not-allowed",
        )}
      >
        {/* The C and the X are separate layers so each can scale and fade on its own. */}
        <motion.svg
          viewBox="0 0 512 512"
          className="absolute size-[40px]"
          style={{ opacity: cOpacity, scale: cScale, overflow: "visible" }}
          aria-hidden
        >
          <path d={CROX_C} fill="none" stroke={CROX_LIME} strokeWidth={56} strokeLinecap="butt" />
        </motion.svg>
        <motion.svg
          viewBox="0 0 512 512"
          className="absolute size-[40px]"
          style={{ scale: xScale, overflow: "visible" }}
          aria-hidden
        >
          <motion.g
            strokeWidth={18}
            strokeLinejoin="round"
            style={{ fill: xFill, stroke: thumbBg, paintOrder: "stroke fill" }}
          >
            <polygon points={CROX_BAR1} />
            <polygon points={CROX_BAR2} />
          </motion.g>
        </motion.svg>
      </motion.div>

      {phase === "loading" && (
        <motion.div
          data-confirm-loading
          className="absolute inset-0 z-20 grid place-items-center"
          style={{ background: GREEN }}
          initial={{ clipPath: `circle(${THUMB / 2}px at ${max + PAD + THUMB / 2}px 50%)` }}
          animate={{ clipPath: `circle(${max + 120}px at ${max + PAD + THUMB / 2}px 50%)` }}
          transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
        >
          <motion.span
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.25, type: "spring", stiffness: 300, damping: 24 }}
          >
            <CroxLoader size={54} color="#ffffff" cut={GREEN} />
          </motion.span>
        </motion.div>
      )}
    </div>
  );
}
