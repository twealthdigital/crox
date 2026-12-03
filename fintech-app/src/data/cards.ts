export type BankCard = {
  id: string;
  last4: string;
  bg: string;
  glow: string;
};

export const bankCards: BankCard[] = [
  { id: "c1", last4: "7642", bg: "#ffe81a", glow: "rgba(255,232,26,0.55)" },
  { id: "c2", last4: "5123", bg: "#2cf0c0", glow: "rgba(44,240,192,0.55)" },
  { id: "c3", last4: "3413", bg: "#1fa3ff", glow: "rgba(31,163,255,0.55)" },
];
