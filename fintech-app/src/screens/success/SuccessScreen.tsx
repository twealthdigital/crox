import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { symbol } from "@/data/rates";
import { formatNumber } from "../send/useCalculator";
import type { Draft, Receipt } from "@/state/flow";
import "./success.css";

type Props = {
  draft: Draft;
  receipt: Receipt;
  onClose: () => void;
  onAgain: () => void;
};

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2.5 text-[13px]">
      <span className="text-white/45">{label}</span>
      <span className="font-semibold text-white">{value}</span>
    </div>
  );
}

export function SuccessScreen({ draft, receipt, onClose, onAgain }: Props) {
  const swap = draft.kind === "swap";
  const amount = swap ? `${symbol[draft.from]}${formatNumber(draft.amount)}` : `$${formatNumber(draft.amount)}`;
  const headline = swap
    ? "Swap complete"
    : draft.kind === "send"
      ? `Sent to ${draft.recipient.name}`
      : `Requested from ${draft.recipient.name}`;

  return (
    <div
      data-success
      className="success-bg relative flex h-full w-full flex-col items-center text-white"
    >
      <div className="flex w-full flex-col items-center rounded-b-[32px] bg-[#1b1c22] px-6 pb-5 pt-[calc(env(safe-area-inset-top)+72px)]">
        <motion.span
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 380, damping: 18 }}
          className="grid size-20 place-items-center rounded-full bg-gain text-white"
        >
          <Check className="size-10" strokeWidth={3} data-check />
        </motion.span>

        <p className="mt-6 text-[36px] font-bold leading-none tracking-tight">{amount}</p>
        <p className="mt-2 text-[15px] font-medium text-white/70">{headline}</p>
        {swap && (
          <p className="mt-1 text-[13px] text-white/45">
            You received {symbol[draft.to]}
            {formatNumber(draft.receive)}
          </p>
        )}

        <motion.div
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.15, type: "spring", stiffness: 260, damping: 28 }}
          className="mt-9 w-full"
        >
          <div className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
            <Row label="Status" value={draft.kind === "request" ? "Waiting for approval" : "Completed"} />
            <Row label="Reference" value={receipt.ref} />
            <Row label="Date" value={receipt.at} />
            <Row label="Fee" value="Free" />
          </div>
        </motion.div>
      </div>

      <div className="absolute inset-x-6 bottom-[calc(env(safe-area-inset-bottom)+28px)] flex flex-col gap-2.5">
        <Button data-done onClick={onClose} className="h-12 bg-white text-[15px] text-ink hover:bg-white/90 active:scale-[0.98]">
          Done
        </Button>
        <Button
          variant="glass"
          onClick={onAgain}
          className="h-12 bg-white/10 text-[15px] text-white hover:bg-white/15 active:scale-[0.98]"
        >
          New transfer
        </Button>
      </div>
    </div>
  );
}
