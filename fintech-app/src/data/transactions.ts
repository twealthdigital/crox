export type TxKind = "apple" | "threads" | "exoplan" | "orange" | "person";

export type Transaction = {
  id: string;
  name: string;
  amount: number;
  kind: TxKind;
  avatar?: string;
  pending?: boolean;
};

export const seedTransactions: Transaction[] = [
  { id: "t1", name: "Apple", amount: -60, kind: "apple" },
  { id: "t2", name: "Threads", amount: -300, kind: "threads" },
  { id: "t3", name: "Apple", amount: 2000, kind: "apple" },
  { id: "t4", name: "Exoplan", amount: -20, kind: "exoplan" },
  { id: "t5", name: "Orbit", amount: -140, kind: "orange" },
  { id: "t6", name: "Threads", amount: -45, kind: "threads" },
];

export const seedBalance = 7854.43;
export const seedSpending = 1385;
