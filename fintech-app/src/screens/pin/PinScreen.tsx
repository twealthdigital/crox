import { useEffect, useRef, useState } from "react";
import { motion, useAnimationControls } from "framer-motion";
import { FlowHeader } from "@/components/FlowHeader";
import { symbol } from "@/data/rates";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/screens/send/useCalculator";
import type { Draft } from "@/state/flow";

const PIN = "1234"; // demo PIN

type Props = { draft: Draft; onBack: () => void; onSuccess: () => void };

export function PinScreen({ draft, onBack, onSuccess }: Props) {
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState(false);
  const shake = useAnimationControls();
  const input = useRef<HTMLInputElement>(null);

  // Wait for the page to finish sliding in before opening the device keyboard.
  useEffect(() => {
    const id = window.setTimeout(() => input.current?.focus({ preventScroll: true }), 500);
    return () => window.clearTimeout(id);
  }, []);

  const label =
    draft.kind === "swap"
      ? `Confirm swap of ${symbol[draft.from]}${formatNumber(draft.amount)}`
      : draft.kind === "send"
        ? `Confirm $${formatNumber(draft.amount)} to ${draft.recipient.name}`
        : `Confirm request to ${draft.recipient.name}`;

  useEffect(() => {
    if (value.length < 4) return;
    if (value === PIN) {
      const id = window.setTimeout(onSuccess, 220);
      return () => window.clearTimeout(id);
    }
    setWrong(true);
    shake.start({ x: [0, -12, 12, -8, 8, 0], transition: { duration: 0.4 } });
    const id = window.setTimeout(() => setValue(""), 420);
    return () => window.clearTimeout(id);
  }, [value, onSuccess, shake]);

  return (
    <div className="relative flex h-full w-full flex-col bg-ink text-white">
      <FlowHeader title="Security" onBack={onBack} />

      <div className="shrink-0 px-6 pb-8 pt-4 text-center">
        <h2 className="text-[24px] font-bold tracking-tight">Enter your PIN</h2>
        <p className="mt-1.5 text-[13px] text-white/55">{label}</p>
        <label className="relative mx-auto mt-3 block w-44 cursor-text py-3">
          <input
            ref={input}
            aria-label="PIN"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            value={value}
            onChange={(e) => {
              setWrong(false);
              setValue(e.target.value.replace(/\D/g, "").slice(0, 4));
            }}
            className="absolute inset-0 size-full text-[16px] opacity-0"
          />
          <motion.div animate={shake} className="flex justify-center gap-4" data-pin-dots>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={cn(
                "size-3.5 rounded-full border-2 transition-colors",
                i < value.length ? (wrong ? "border-red-400 bg-red-400" : "border-lime bg-lime") : "border-white/30",
              )}
            />
          ))}
          </motion.div>
        </label>
        <p className={cn("mt-1 h-4 text-[12px]", wrong ? "text-red-400" : "text-white/35")}>
          {wrong ? "Wrong PIN, try again" : "Tap the dots to type. Demo PIN: 1234"}
        </p>
      </div>
    </div>
  );
}
