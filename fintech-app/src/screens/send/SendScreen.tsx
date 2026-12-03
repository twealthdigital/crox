import { ChevronDown, Delete } from "lucide-react";
import { motion } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBar } from "@/components/phone/StatusBar";
import { WhiteSheet } from "@/components/phone/WhiteSheet";
import type { Recipient } from "@/data/people";
import { cn } from "@/lib/utils";
import { formatNumber, useCalculator, type Op } from "./useCalculator";
import "./send.css";

const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "del"] as const;
const ops: Op[] = ["+", "−", "×", "÷"];

type Props = {
  recipient: Recipient;
  onConfirm: (amount: number) => void;
};

export function SendScreen({ recipient, onConfirm }: Props) {
  const calc = useCalculator();
  const empty = calc.a === "";

  return (
    <div className="relative h-full w-full bg-ink">
      <StatusBar />

      <WhiteSheet className="send-sheet top-[58px] bottom-0">
        <div className="flex justify-center pt-3">
          <Tabs defaultValue="send">
            <TabsList>
              <TabsTrigger value="send">Send</TabsTrigger>
              <TabsTrigger value="request">Request</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <p className="mt-3 flex items-center justify-center gap-1 text-[10px] text-neutral-400">
          {recipient.name} · 7642 USD <ChevronDown className="size-3" />
        </p>

        <motion.div
          data-amount-block
          drag={calc.isReady ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={{ left: 0, right: 0.5 }}
          dragSnapToOrigin
          onDragEnd={(_, info) => {
            if (info.offset.x > 110) onConfirm(calc.result);
          }}
          className="absolute inset-x-0 top-[130px] px-6"
        >
          <div className="relative flex items-baseline justify-center gap-1.5" data-amount>
            <span
              className={cn(
                "text-[48px] font-bold leading-none tracking-tight",
                empty ? "text-neutral-200" : "text-neutral-800",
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
            ) : (
              <span>Available $7,854.43</span>
            )}
          </div>

          <p
            data-swipe-hint
            className={cn(
              "mt-9 text-center text-[11px] font-medium text-neutral-400 transition-opacity",
              calc.isReady ? "opacity-100" : "opacity-0",
            )}
          >
            Swipe right to confirm
          </p>
        </motion.div>

        <div className="absolute inset-x-0 top-[370px] flex justify-center gap-11 text-[22px] font-medium text-neutral-500">
          {ops.map((o) => (
            <button key={o} data-op={o} onClick={() => calc.pressOp(o)} className="w-8 outline-none">
              {o}
            </button>
          ))}
        </div>

        <div className="keypad absolute inset-x-4 bottom-5 grid grid-cols-3 gap-2.5 p-3">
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
