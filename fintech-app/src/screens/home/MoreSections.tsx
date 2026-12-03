import { ChevronRight, Gift, Laptop, Plane } from "lucide-react";

const goals = [
  { name: "New laptop", Icon: Laptop, saved: 2150, target: 3000 },
  { name: "Trip to Lisbon", Icon: Plane, saved: 900, target: 2500 },
];

// One hue, four steps: reads as a single chart instead of a rainbow.
const categories = [
  { name: "Food", amount: 420, color: "#12261d" },
  { name: "Shopping", amount: 380, color: "#2f5a43" },
  { name: "Subscriptions", amount: 310, color: "#6f9680" },
  { name: "Transport", amount: 275, color: "#b5cabb" },
];
const catTotal = categories.reduce((s, c) => s + c.amount, 0);

const LIMIT = 3000;
const FILL = "#d6e4d9";

/** Everything below the transactions. Sits on the dark page, with one lighter card for contrast. */
export function MoreSections({ spending }: { spending: number }) {
  const used = Math.min(100, (spending / LIMIT) * 100);

  return (
    <div className="relative z-10 space-y-7 px-4 pb-[calc(env(safe-area-inset-bottom)+128px)] pt-8 text-white">
      <section>
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[15px] font-semibold">Savings goals</h3>
          <span className="text-[13px] font-semibold text-white/55">New goal</span>
        </div>
        <div className="dark-surface mt-3 divide-y divide-white/[0.07]">
          {goals.map(({ name, Icon, saved, target }) => (
            <div key={name} className="p-4">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-white/[0.09] text-white/85">
                  <Icon className="size-[18px]" strokeWidth={2} />
                </span>
                <div className="flex-1">
                  <p className="text-[15px] font-semibold">{name}</p>
                  <p className="text-[12px] text-white/45">
                    ${saved.toLocaleString("en-US")} of ${target.toLocaleString("en-US")}
                  </p>
                </div>
                <p className="text-[14px] font-semibold tabular-nums text-white/85">
                  {Math.round((saved / target) * 100)}%
                </p>
              </div>
              <div className="mt-3.5 h-1 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full" style={{ width: `${(saved / target) * 100}%`, background: FILL }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="px-1 text-[15px] font-semibold">Where it goes</h3>
        <div className="mt-3 rounded-[22px] bg-[#e9eee8] p-4 text-ink shadow-[0_14px_34px_-18px_rgba(0,0,0,0.7)]">
          <div className="flex h-2.5 gap-[3px] overflow-hidden rounded-full">
            {categories.map((c) => (
              <span key={c.name} style={{ width: `${(c.amount / catTotal) * 100}%`, background: c.color }} />
            ))}
          </div>
          <ul className="mt-4 space-y-3">
            {categories.map((c) => (
              <li key={c.name} className="flex items-center gap-3 text-[14px]">
                <span className="size-2.5 rounded-full" style={{ background: c.color }} />
                <span className="flex-1 font-medium text-neutral-600">{c.name}</span>
                <span className="font-semibold tabular-nums">${c.amount}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="dark-surface p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[13px] font-medium text-white/50">Monthly spending limit</p>
            <p className="mt-0.5 text-[17px] font-bold tabular-nums">
              ${spending.toLocaleString("en-US")}
              <span className="text-[14px] font-medium text-white/40"> / ${LIMIT.toLocaleString("en-US")}</span>
            </p>
          </div>
          <ChevronRight className="size-5 text-white/35" />
        </div>
        <div className="mt-3.5 h-1 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full" style={{ width: `${used}%`, background: FILL }} />
        </div>
      </section>

      <section className="invite relative overflow-hidden rounded-[24px] p-5">
        <span className="grid size-10 place-items-center rounded-full bg-white/10 text-white/90">
          <Gift className="size-5" strokeWidth={2} />
        </span>
        <p className="mt-4 text-[18px] font-semibold leading-snug">
          Invite a friend, you both get $10
        </p>
        <p className="mt-1.5 text-[13px] text-white/50">Paid out after their first transfer.</p>
        <button className="mt-4 h-10 rounded-full bg-[#e9eee8] px-5 text-[14px] font-semibold text-ink outline-none active:scale-[0.97]">
          Invite
        </button>
      </section>
    </div>
  );
}
