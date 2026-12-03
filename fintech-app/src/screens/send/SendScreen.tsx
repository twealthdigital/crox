import { ChevronDown, Delete } from "lucide-react";
import { motion } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FlowHeader } from "@/components/FlowHeader";
import { HoldToConfirm } from "@/components/HoldToConfirm";
import { WhiteSheet } from "@/components/phone/WhiteSheet";
import type { Recipient } from "@/data/people";
import { money } from "@/lib/format";
import { useStore, type Mode } from "@/state/store";
import { cn } from "@/lib/utils";
import { useCalculator } from "./useCalculator";
import "./send.css";

const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "del"] as const;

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

  const press = (k: (typeof keys)[number]) => {
    navigator.vibrate?.(8);
    if (k === "del") calc.backspace();
    else calc.pressKey(k);
  };

  const label = over
    ? "Insufficient balance"
    : !calc.isReady
      ? "Enter an amount"
      : mode === "send"
        ? "Hold and drag to send"
        : "Hold and drag to request";

  return (
    <div className="relative flex h-full w-full flex-col bg-ink">
      <FlowHeader title={mode === "send" ? "Send money" : "Request money"} onBack={onBack} />
      <WhiteSheet className="send-sheet">
        <div className="shrink-0 px-5 pt-1">
          <Tabs value={mode} onValueChange={(v) => onModeChange(v as Mode)}>
            <TabsList className="grid w-full grid-cols-2 gap-0 rounded-full bg-neutral-100 p-1.5">
              <TabsTrigger
                value="send"
                className="h-12 rounded-full px-3 text-[17px] font-semibold text-neutral-500 transition-all data-[state=active]:bg-ink data-[state=active]:text-white data-[state=active]:shadow-[0_6px_14px_-6px_rgba(14,18,22,0.6)]"
              >
                Send
              </TabsTrigger>
              <TabsTrigger
                value="request"
                className="h-12 rounded-full px-3 text-[17px] font-semibold text-neutral-500 transition-all data-[state=active]:bg-ink data-[state=active]:text-white data-[state=active]:shadow-[0_6px_14px_-6px_rgba(14,18,22,0.6)]"
              >
                Request
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="mt-3.5 flex items-center gap-3 rounded-[20px] bg-neutral-50 px-3.5 py-2.5 ring-1 ring-neutral-100">
            <Avatar className="size-10">
              <AvatarImage src={recipient.avatar} />
              <AvatarFallback>{recipient.name[0]}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[16px] font-semibold leading-tight">{recipient.name}</p>
              <p className="truncate text-[13px] text-neutral-500">USD · 7642</p>
            </div>
            <ChevronDown className="size-5 text-neutral-400" strokeWidth={2.2} />
          </div>
        </div>

        <div data-amount-block className="flex min-h-0 flex-1 flex-col items-center justify-center px-6">
          <div className="flex items-baseline justify-center gap-1.5" data-amount>
            <span
              className={cn(
                "text-[60px] font-bold leading-none tracking-tight tabular-nums",
                empty ? "text-neutral-300" : over ? "text-red-500" : "text-ink",
              )}
            >
              ${empty ? "0.00" : calc.a}
            </span>
          </div>
          <p className={cn("mt-3 text-[14px] font-medium", over ? "text-red-500" : "text-neutral-500")}>
            {over ? "Insufficient balance" : `Available $${money(balance)}`}
          </p>
        </div>

        <div className="shrink-0 px-5 pb-4">
          <HoldToConfirm
            key={mode}
            label={label}
            enabled={canConfirm}
            onConfirm={() => onConfirm(calc.result)}
          />
        </div>

        <div className="keypad mx-4 mb-[calc(env(safe-area-inset-bottom)+16px)] grid shrink-0 grid-cols-3 gap-2.5 p-3">
          {keys.map((k) => (
            <motion.button
              key={k}
              data-key={k}
              aria-label={k === "del" ? "Delete" : k}
              whileTap={{ scale: 0.9, backgroundColor: "#2d3944" }}
              transition={{ type: "spring", stiffness: 600, damping: 28 }}
              className="key outline-none"
              onClick={() => press(k)}
            >
              {k === "del" ? <Delete className="size-6 text-white" strokeWidth={1.9} /> : k}
            </motion.button>
          ))}
        </div>
      </WhiteSheet>
    </div>
  );
}
