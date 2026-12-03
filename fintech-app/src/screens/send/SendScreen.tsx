import { ChevronDown, ChevronLeft, Delete } from "lucide-react";
import { motion } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WhiteSheet } from "@/components/phone/WhiteSheet";
import type { Recipient } from "@/data/people";
import { money } from "@/lib/format";
import { useStore, type Mode } from "@/state/store";
import { cn } from "@/lib/utils";
import { formatNumber, useCalculator, type Op } from "./useCalculator";
import "./send.css";

const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "del"] as const;
const ops: Op[] = ["+", "−", "×", "÷"];

type Props = {
  recipient: Recipient;
  mode: Mode;
  onModeChange: (m: Mode) => void;
  onBack: () => void;
  onConfirm: (amount: number) => void;
};

export function SendScreen({ recipient, mode, onModeChange, onBack, onConfirm }: Props) {
  const { balance } = useStore();
  const calc = useCalculator();
  const empty = calc.a === "";
  const over = mode === "send" && calc.result > balance;
  const canConfirm = calc.isReady && !over;

  return (
    <div className="relative flex h-full w-full flex-col bg-ink pt-[calc(env(safe-area-inset-top)+12px)]">
      <WhiteSheet className="send-sheet">
        <button
          aria-label="Back"
          onClick={onBack}
          className="absolute left-3 top-4 z-10 grid size-8 place-items-center rounded-full text-neutral-400 outline-none active:bg-neutral-100"
        >
          <ChevronLeft className="size-5" />
        </button>

        <div className="flex shrink-0 justify-center pt-3">
          <Tabs value={mode} onValueChange={(v) => onModeChange(v as Mode)}>
            <TabsList>
              <TabsTrigger value="send">Send</TabsTrigger>
              <TabsTrigger value="request">Request</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <p className="mt-3 flex shrink-0 items-center justify-center gap-1 text-[10px] text-neutral-400">
          {recipient.name} · 7642 USD <ChevronDown className="size-3" />
        </p>

        <motion.div
          data-amount-block
          drag={canConfirm ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={{ left: 0, right: 0.5 }}
          dragSnapToOrigin
          onDragEnd={(_, info) => {
            if (info.offset.x > 110 && canConfirm) onConfirm(calc.result);
          }}
          className="flex min-h-0 flex-1 flex-col justify-center px-6"
        >
          <div className="relative flex items-baseline justify-center gap-1.5" data-amount>
            <span
              className={cn(
                "text-[48px] font-bold leading-none tracking-tight",
                empty ? "text-neutral-200" : over ? "text-red-500" : "text-neutral-800",
              )}
            >
              ${empty ? " 0.00" : calc.a}
            </span>
            {calc.op && (
              <span className="text-[30px] font-bold leading-none text-neutral-300">
                <span className="mr-0.5 text-[20px]">{calc.op}</span>
                {calc.b}
              </span>
            )}
            {calc.isReady && !calc.hasExpression && (
              <Avatar className="absolute right-0 top-1/2 size-6 -translate-y-1/2">
                <AvatarImage src={recipient.avatar} />
                <AvatarFallback>{recipient.name[0]}</AvatarFallback>
              </Avatar>
            )}
          </div>

          <div className="mt-3 flex h-4 items-center justify-center text-[10px] text-neutral-300">
            {calc.hasExpression ? (
              <span data-result>= {formatNumber(calc.result)}</span>
            ) : over ? (
              <span className="text-red-400">Insufficient balance</span>
            ) : (
              <span>Available ${money(balance)}</span>
            )}
          </div>

          <p
            data-swipe-hint
            className={cn(
              "mt-9 text-center text-[11px] font-medium text-neutral-400 transition-opacity",
              canConfirm ? "opacity-100" : "opacity-0",
            )}
          >
            {mode === "send" ? "Swipe right to confirm" : "Swipe right to request"}
          </p>
        </motion.div>

        <div className="flex shrink-0 justify-center gap-11 pb-3 text-[22px] font-medium text-neutral-500">
          {ops.map((o) => (
            <button key={o} data-op={o} onClick={() => calc.pressOp(o)} className="w-8 outline-none">
              {o}
            </button>
          ))}
        </div>

        <div className="keypad mx-4 mb-[calc(env(safe-area-inset-bottom)+20px)] grid shrink-0 grid-cols-3 gap-2.5 p-3">
          {keys.map((k) => (
            <button
              key={k}
              data-key={k}
              className="key outline-none active:bg-neutral-100"
              onClick={() => (k === "del" ? calc.backspace() : calc.pressKey(k))}
            >
              {k === "del" ? <Delete className="size-5" strokeWidth={1.8} /> : k}
            </button>
          ))}
        </div>
      </WhiteSheet>
    </div>
  );
}
