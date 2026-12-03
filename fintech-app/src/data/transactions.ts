export type TxKind = "apple" | "threads" | "exoplan" | "orange";

export type Transaction = {
  id: string;
  name: string;
  amount: string;
  positive?: boolean;
  kind: TxKind;
};

export const transactions: Transaction[] = [
  { id: "t1", name: "Apple", amount: "−60 $", kind: "apple" },
  { id: "t2", name: "Threads", amount: "−300 $", kind: "threads" },
  { id: "t3", name: "Apple", amount: "2 000 $", positive: true, kind: "apple" },
  { id: "t4", name: "Exoplan", amount: "−20 $", kind: "exoplan" },
  { id: "t5", name: "Orbit", amount: "−140 $", kind: "orange" },
  { id: "t6", name: "Threads", amount: "−45 $", kind: "threads" },
];

export const balance = { whole: "7,854", cents: ".43", spending: "$1,385" };
