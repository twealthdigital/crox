import { useEffect, useState } from "react";
import { Delete } from "lucide-react";
import { motion, useAnimationControls } from "framer-motion";
import { FlowHeader } from "@/components/FlowHeader";
import { WhiteSheet } from "@/components/phone/WhiteSheet";
import { symbol } from "@/data/rates";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/screens/send/useCalculator";
import type { Draft } from "@/state/flow";
import "@/screens/send/send.css";

const PIN = "1234"; // demo PIN
const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"] as const;

type Props = { draft: Draft; onBack: () => void; onSuccess: () => void };

export function PinScreen({ draft, onBack, onSuccess }: Props) {
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState(false);
  const shake = useAnimationControls();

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

  const press = (k: string) => {
    if (k === "del") return setValue((v) => v.slice(0, -1));
    if (k === "" || value.length >= 4) return;
    setWrong(false);
    setValue((v) => v + k);
  };

  return (
    <div className="relative flex h-full w-full flex-col bg-ink text-white">
      <FlowHeader title="Security" onBack={onBack} />

      <div className="shrink-0 px-6 pb-8 pt-4 text-center">
        <h2 className="text-[24px] font-bold tracking-tight">Enter your PIN</h2>
        <p className="mt-1.5 text-[13px] text-white/55">{label}</p>
        <motion.div animate={shake} className="mt-6 flex justify-center gap-4" data-pin-dots>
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
        <p className={cn("mt-4 h-4 text-[12px]", wrong ? "text-red-400" : "text-white/35")}>
          {wrong ? "Wrong PIN, try again" : "Demo PIN: 1234"}
        </p>
      </div>

      <WhiteSheet>
        <div className="keypad mx-4 mb-[calc(env(safe-area-inset-bottom)+20px)] mt-auto grid shrink-0 grid-cols-3 gap-2.5 p-3">
          {keys.map((k, i) =>
            k === "" ? (
              <span key={i} />
            ) : (
              <button
                key={i}
                data-key={k}
                onClick={() => press(k)}
                className="key outline-none active:bg-neutral-100"
              >
                {k === "del" ? <Delete className="size-5" strokeWidth={1.8} /> : k}
              </button>
            ),
          )}
        </div>
      </WhiteSheet>
    </div>
  );
}
