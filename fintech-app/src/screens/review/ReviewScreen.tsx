import { ArrowDown } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { FlowHeader } from "@/components/FlowHeader";
import { WhiteSheet } from "@/components/phone/WhiteSheet";
import { symbol } from "@/data/rates";
import { formatNumber } from "@/screens/send/useCalculator";
import type { Draft } from "@/state/flow";

type Props = { draft: Draft; onBack: () => void; onConfirm: () => void };

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-3.5 text-[14px]">
      <span className="text-neutral-400">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

export function ReviewScreen({ draft, onBack, onConfirm }: Props) {
  const swap = draft.kind === "swap";
  const title = swap ? "Review swap" : draft.kind === "send" ? "Review transfer" : "Review request";

  return (
    <div className="relative flex h-full w-full flex-col bg-ink text-white">
      <FlowHeader title={title} onBack={onBack} />

      <div className="shrink-0 px-6 pb-7 pt-3 text-center">
        <p className="text-[13px] font-medium text-white/55">
          {swap ? "You pay" : draft.kind === "send" ? "You're sending" : "You're requesting"}
        </p>
        <p className="mt-1.5 text-[46px] font-bold leading-none tracking-tight tabular-nums" data-review-amount>
          {swap ? symbol[draft.from] : "$"}
          {formatNumber(draft.amount)}
        </p>
        {swap && (
          <p className="mt-3 flex items-center justify-center gap-2 text-[15px] font-semibold text-lime">
            <ArrowDown className="size-4" strokeWidth={2.6} />
            {symbol[draft.to]}
            {formatNumber(draft.receive)}
          </p>
        )}
        {!swap && (
          <div className="mt-4 flex items-center justify-center gap-2.5">
            <Avatar className="size-8">
              <AvatarImage src={draft.recipient.avatar} />
              <AvatarFallback>{draft.recipient.name[0]}</AvatarFallback>
            </Avatar>
            <span className="text-[15px] font-semibold">{draft.recipient.name}</span>
          </div>
        )}
      </div>

      <WhiteSheet>
        <div className="flex min-h-0 flex-1 flex-col px-6 pt-3">
          <div className="divide-y divide-neutral-100">
            {draft.kind === "swap" ? (
              <>
                <Row label="From" value={draft.from} />
                <Row label="To" value={draft.to} />
                <Row
                  label="Rate"
                  value={`1 ${draft.from} ≈ ${formatNumber(draft.rate)} ${draft.to}`}
                />
                <Row label="Fee" value="Free" />
              </>
            ) : (
              <>
                <Row label={draft.kind === "send" ? "To" : "From"} value={draft.recipient.name} />
                <Row label="Account" value={draft.recipient.handle} />
                <Row label={draft.kind === "send" ? "Pay from" : "Into"} value="Fortune · Main" />
                <Row label="Fee" value="Free" />
                <Row label="Arrives" value={draft.kind === "send" ? "Instantly" : "When approved"} />
              </>
            )}
          </div>

          <div className="mt-auto flex flex-col gap-2.5 pb-[calc(env(safe-area-inset-bottom)+24px)]">
            <Button
              data-confirm
              onClick={onConfirm}
              className="h-12 bg-ink text-[15px] active:scale-[0.98]"
            >
              {swap ? "Confirm swap" : draft.kind === "send" ? `Send $${formatNumber(draft.amount)}` : "Send request"}
            </Button>
            <Button variant="secondary" onClick={onBack} className="h-12 text-[15px] active:scale-[0.98]">
              Edit
            </Button>
          </div>
        </div>
      </WhiteSheet>
    </div>
  );
}
