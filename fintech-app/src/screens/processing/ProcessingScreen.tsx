import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { CroxLoader } from "@/components/CroxLoader";
import type { Draft } from "@/state/flow";

const STEP_MS = 850;

function stepsFor(d: Draft) {
  if (d.kind === "swap") return ["Locking the rate", "Converting your money", "Updating your wallets"];
  if (d.kind === "send") return ["Verifying details", "Securing the transfer", `Sending to ${d.recipient.name}`];
  return ["Verifying details", "Creating the request", `Notifying ${d.recipient.name}`];
}

/** Last stop before the success screen: the loader plus a short checklist. */
export function ProcessingScreen({ draft, onDone }: { draft: Draft; onDone: () => void }) {
  const steps = stepsFor(draft);
  const [done, setDone] = useState(0);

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
      <ul className="mt-12 w-full max-w-[260px] space-y-3.5">
        {steps.map((s, i) => (
          <li key={s} className="flex items-center gap-3 text-[14px]">
            <span
              className={`grid size-5 shrink-0 place-items-center rounded-full ${
                i < done ? "bg-lime text-ink" : "border border-white/25"
              }`}
            >
              {i < done && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 22 }}>
                  <Check className="size-3" strokeWidth={3.2} />
                </motion.span>
              )}
            </span>
            <span className={i <= done ? "font-medium text-white" : "text-white/35"}>{s}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
