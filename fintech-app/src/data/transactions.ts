export type TxKind = "apple" | "threads" | "exoplan" | "orange" | "person" | "swap";

export type Transaction = {
  id: string;
  name: string;
  amount: number;
  kind: TxKind;
  avatar?: string;
  pending?: boolean;
  /** Group label on the home list. New transfers have none and land under "Today". */
  day?: string;
};

export const seedTransactions: Transaction[] = [
  { id: "t1", name: "Apple", amount: -60, kind: "apple", day: "Today" },
  { id: "t2", name: "Threads", amount: -300, kind: "threads", day: "Today" },
  { id: "t3", name: "Apple", amount: 2000, kind: "apple", day: "Yesterday" },
  { id: "t4", name: "Exoplan", amount: -20, kind: "exoplan", day: "Yesterday" },
  { id: "t5", name: "Orbit", amount: -140, kind: "orange", day: "Monday" },
  { id: "t6", name: "Threads", amount: -45, kind: "threads", day: "Monday" },
  { id: "t7", name: "Orbit", amount: -22.5, kind: "orange", day: "Sunday" },
  { id: "t8", name: "Threads", amount: -18, kind: "threads", day: "Sunday" },
  { id: "t9", name: "Apple", amount: 150, kind: "apple", day: "Last week" },
  { id: "t10", name: "Exoplan", amount: -35, kind: "exoplan", day: "Last week" },
];

/** Spend per day for the last 7 days, oldest first. Adds up to seedSpending. */
export const weeklySpend = [120, 340, 90, 420, 60, 210, 145];

export const seedBalance = 7854.43;
export const seedSpending = 1385;
