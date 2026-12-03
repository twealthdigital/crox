import type { Recipient } from "@/data/people";
import type { Cur } from "@/data/rates";

/** What the person is about to confirm, carried through review → PIN → processing → success. */
export type Draft =
  | { kind: "send" | "request"; amount: number; recipient: Recipient }
  | { kind: "swap"; amount: number; from: Cur; to: Cur; receive: number; rate: number };

export type Receipt = { ref: string; at: string };

export function newReceipt(): Receipt {
  const ref = `CRX-${Math.floor(10000000 + Math.random() * 89999999)}`;
  const at = new Date().toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  return { ref, at };
}
