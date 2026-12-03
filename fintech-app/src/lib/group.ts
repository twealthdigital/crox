import type { Transaction } from "@/data/transactions";

/** Groups transactions by their day label, keeping first-seen order. New transfers count as "Today". */
export function groupByDay(list: Transaction[]) {
  const out: { day: string; items: Transaction[] }[] = [];
  for (const t of list) {
    const day = t.day ?? "Today";
    const g = out.find((x) => x.day === day);
    if (g) g.items.push(t);
    else out.push({ day, items: [t] });
  }
  return out;
}
