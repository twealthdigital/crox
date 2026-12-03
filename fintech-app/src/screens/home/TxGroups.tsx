import { groupByDay } from "@/lib/group";
import type { Transaction } from "@/data/transactions";
import { txAmount } from "@/lib/format";
import { cn } from "@/lib/utils";
import { TxLogo } from "./TxLogo";

/** Day headings with a white card of rows under each. */
export function TxGroups({ list }: { list: Transaction[] }) {
  return (
    <>
      {groupByDay(list).map((g) => (
        <div key={g.day}>
          <p className="mb-2 mt-4 px-1 text-[12px] font-semibold uppercase tracking-wider text-neutral-400">
            {g.day}
          </p>
          <ul className="surface divide-y divide-neutral-100 overflow-hidden">
            {g.items.map((t) => (
              <li key={t.id} className="flex items-center gap-3.5 px-4 py-3 transition-colors active:bg-neutral-50">
                <TxLogo kind={t.kind} avatar={t.avatar} name={t.name} />
                <span className="flex-1 truncate text-[15px] font-semibold">{t.name}</span>
                <span
                  className={cn(
                    "text-[14px] font-semibold tabular-nums",
                    t.pending ? "text-neutral-400" : t.amount > 0 ? "text-gain" : "text-ink",
                  )}
                >
                  {t.pending ? "Pending " : ""}
                  {txAmount(t.amount)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}
