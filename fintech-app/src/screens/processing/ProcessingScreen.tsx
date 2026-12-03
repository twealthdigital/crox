import { useEffect, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "framer-motion";
import { CROX_LIME, CroxLoader } from "@/components/CroxLoader";
import type { Draft } from "@/state/flow";

const STEP_MS = 850;

function stepsFor(d: Draft) {
  if (d.kind === "swap") return ["Locking the rate", "Converting your money", "Updating your wallets"];
  if (d.kind === "send") return ["Verifying details", "Securing the transfer", `Sending to ${d.recipient.name}`];
  return ["Verifying details", "Creating the request", `Notifying ${d.recipient.name}`];
}

/** Last stop before the success screen: the loader plus a progress bar. */
export function ProcessingScreen({ draft, onDone }: { draft: Draft; onDone: () => void }) {
  const steps = stepsFor(draft);
  const [done, setDone] = useState(0);

  const current = Math.min(done, steps.length - 1);
  const target = (Math.min(done + 1, steps.length) / steps.length) * 100;
  const progress = useMotionValue(0);
  const width = useTransform(progress, (v) => `${v}%`);
  const percent = useTransform(progress, (v) => `${Math.round(v)}%`);

  useEffect(() => {
    const controls = animate(progress, target, { duration: STEP_MS / 1000, ease: "easeInOut" });
    return () => controls.stop();
  }, [progress, target]);

  useEffect(() => {
    if (done >= steps.length) {
      const id = window.setTimeout(onDone, 350);
      return () => window.clearTimeout(id);
    }
    const id = window.setTimeout(() => setDone((n) => n + 1), STEP_MS);
    return () => window.clearTimeout(id);
  }, [done, steps.length, onDone]);

  return (
    <div data-processing className="flex h-full w-full flex-col items-center justify-center bg-[#0A0A0F] px-10 text-white">
      <CroxLoader size={104} />
      <div className="mt-14 flex w-full max-w-[280px] flex-col items-center text-center">
        <motion.span className="text-[34px] font-semibold leading-none tracking-tight tabular-nums">{percent}</motion.span>
        <div
          role="progressbar"
          aria-label={steps[current]}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(target)}
          className="mt-5 h-2 w-full overflow-hidden rounded-full bg-white/10"
        >
          <motion.div className="h-full rounded-full shadow-[0_0_16px_rgba(182,255,26,0.55)]" style={{ width, background: CROX_LIME }} />
        </div>
        <div aria-live="polite" className="mt-5 h-5 w-full">
          <AnimatePresence mode="wait">
            <motion.p
              key={current}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="text-[14px] font-medium leading-5"
            >
              {steps[current]}
            </motion.p>
          </AnimatePresence>
        </div>
        <p className="mt-1.5 text-[12px] text-white/40">
          Step {current + 1} of {steps.length}
        </p>
      </div>
    </div>
  );
}
