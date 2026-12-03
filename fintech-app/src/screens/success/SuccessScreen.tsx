import { Check } from "lucide-react";
import type { Recipient } from "@/data/people";
import { formatNumber } from "../send/useCalculator";
import "./success.css";

type Props = {
  amount: number;
  recipient: Recipient;
  onClose: () => void;
};

export function SuccessScreen({ amount, recipient, onClose }: Props) {
  return (
    <button
      data-success
      onClick={onClose}
      className="success-bg relative block h-full w-full text-white outline-none"
    >
      <div className="absolute inset-x-0 top-[330px] flex flex-col items-center">
        <Check className="size-14" strokeWidth={2.6} data-check />
        <p className="mt-2 text-[30px] font-bold tracking-tight">${formatNumber(amount)}</p>
        <p className="mt-1 text-[14px] font-medium text-white/85">Sent to {recipient.name}</p>
      </div>
      <p className="absolute inset-x-0 bottom-9 text-center text-[10px] text-white/40">
        Tap anywhere to close
      </p>
    </button>
  );
}
