import { ChevronRight, Gift, Laptop, Plane } from "lucide-react";
import { money } from "@/lib/format";

const goals = [
  { name: "New laptop", Icon: Laptop, saved: 2150, target: 3000 },
  { name: "Trip to Lisbon", Icon: Plane, saved: 900, target: 2500 },
];

const categories = [
  { name: "Food", amount: 420, color: "#17d52b" },
  { name: "Shopping", amount: 380, color: "#1fa3ff" },
  { name: "Subscriptions", amount: 310, color: "#ffe81a" },
  { name: "Transport", amount: 275, color: "#2cf0c0" },
];
const catTotal = categories.reduce((s, c) => s + c.amount, 0);

const LIMIT = 3000;

/** Everything below the transactions: dark panels that sit directly on the page background. */
export function MoreSections({ spending }: { spending: number }) {
  const used = Math.min(100, (spending / LIMIT) * 100);

  return (
    <div className="relative z-10 space-y-7 px-4 pb-[calc(env(safe-area-inset-bottom)+128px)] pt-8 text-white">
      <section>
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[15px] font-semibold">Savings goals</h3>
          <span className="text-[13px] font-semibold text-lime">New goal</span>
        </div>
        <div className="mt-3 space-y-2.5">
          {goals.map(({ name, Icon, saved, target }) => (
            <div key={name} className="dark-surface p-4">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-lime/15 text-lime">
                  <Icon className="size-[18px]" strokeWidth={2.2} />
                </span>
                <div className="flex-1">
                  <p className="text-[15px] font-semibold">{name}</p>
                  <p className="text-[12px] text-white/50">
                    ${saved.toLocaleString("en-US")} of ${target.toLocaleString("en-US")}
                  </p>
                </div>
                <p className="text-[14px] font-bold tabular-nums">{Math.round((saved / target) * 100)}%</p>
              </div>
              <div className="mt-3.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-lime" style={{ width: `${(saved / target) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="px-1 text-[15px] font-semibold">Where it goes</h3>
        <div className="dark-surface mt-3 p-4">
          <div className="flex h-2.5 gap-1 overflow-hidden rounded-full">
            {categories.map((c) => (
              <span key={c.name} style={{ width: `${(c.amount / catTotal) * 100}%`, background: c.color }} />
            ))}
          </div>
          <ul className="mt-4 space-y-3">
            {categories.map((c) => (
              <li key={c.name} className="flex items-center gap-3 text-[14px]">
                <span className="size-2.5 rounded-full" style={{ background: c.color }} />
                <span className="flex-1 font-medium text-white/85">{c.name}</span>
                <span className="font-semibold tabular-nums">${money(c.amount).replace(/\.00$/, "")}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="dark-surface p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[13px] font-medium text-white/55">Monthly spending limit</p>
            <p className="mt-0.5 text-[17px] font-bold tabular-nums">
              ${spending.toLocaleString("en-US")}
              <span className="text-[14px] font-medium text-white/45"> / ${LIMIT.toLocaleString("en-US")}</span>
            </p>
          </div>
          <ChevronRight className="size-5 text-white/40" />
        </div>
        <div className="mt-3.5 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-card-mint" style={{ width: `${used}%` }} />
        </div>
      </section>

      <section className="invite relative overflow-hidden rounded-[24px] p-5">
        <span className="grid size-10 place-items-center rounded-full bg-lime text-ink">
          <Gift className="size-5" strokeWidth={2.2} />
        </span>
        <p className="mt-4 text-[19px] font-bold leading-snug">Invite a friend,
          <br />you both get $10</p>
        <p className="mt-1.5 text-[13px] text-white/60">Paid out after their first transfer.</p>
        <button className="mt-4 h-10 rounded-full bg-lime px-5 text-[14px] font-semibold text-ink outline-none active:scale-[0.97]">
          Invite
        </button>
      </section>
    </div>
  );
}
