export type BankCard = {
  id: string;
  last4: string;
  number: string;
  bg: string;
  glow: string;
  frozen: boolean;
  revealed: boolean;
  online: boolean;
  contactless: boolean;
};

const base = { frozen: false, revealed: false, online: true, contactless: true };

export const seedCards: BankCard[] = [
  { id: "c1", last4: "7642", number: "5412 7534 9026 7642", bg: "#ffe81a", glow: "rgba(255,232,26,0.55)", ...base },
  { id: "c2", last4: "5123", number: "4539 1488 0343 5123", bg: "#2cf0c0", glow: "rgba(44,240,192,0.55)", ...base },
  { id: "c3", last4: "3413", number: "5105 1051 0510 3413", bg: "#1fa3ff", glow: "rgba(31,163,255,0.55)", ...base },
];

export const newCardPalette = [
  { bg: "#ff7ac8", glow: "rgba(255,122,200,0.55)" },
  { bg: "#ff9a3d", glow: "rgba(255,154,61,0.55)" },
  { bg: "#a78bfa", glow: "rgba(167,139,250,0.55)" },
];
