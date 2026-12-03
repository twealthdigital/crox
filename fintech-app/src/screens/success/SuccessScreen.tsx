import { Check } from "lucide-react";
import type { Recipient } from "@/data/people";
import type { Mode } from "@/state/store";
import { formatNumber } from "../send/useCalculator";
import "./success.css";

type Props = {
  amount: number;
  recipient: Recipient;
  mode: Mode;
  onClose: () => void;
};

export function SuccessScreen({ amount, recipient, mode, onClose }: Props) {
  return (
    <button
      data-success
      onClick={onClose}
      className="success-bg relative flex h-full w-full flex-col items-center justify-center text-white outline-none"
    >
      <Check className="size-14" strokeWidth={2.6} data-check />
      <p className="mt-2 text-[30px] font-bold tracking-tight">${formatNumber(amount)}</p>
      <p className="mt-1 text-[14px] font-medium text-white/85">
        {mode === "send" ? `Sent to ${recipient.name}` : `Requested from ${recipient.name}`}
      </p>
      <p className="absolute inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+36px)] text-center text-[10px] text-white/40">
        Tap anywhere to close
      </p>
    </button>
  );
}
