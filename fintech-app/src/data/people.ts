import me from "@/assets/avatars/me.webp";
import sarah from "@/assets/avatars/sarah.webp";
import pavlo from "@/assets/avatars/pavlo.webp";
import jordan from "@/assets/avatars/jordan.webp";
import chris from "@/assets/avatars/chris.webp";
import emily from "@/assets/avatars/emily.webp";
import taylor from "@/assets/avatars/taylor.webp";
import gigi from "@/assets/avatars/gigi.svg";
import bella from "@/assets/avatars/bella.svg";

export type Recipient = {
  id: string;
  name: string;
  handle: string;
  avatar?: string;
};

export type Account = {
  id: string;
  name: string;
  bank: string;
  avatar?: string;
  mine?: boolean;
};

export const currentUser = { name: "Fortune", avatar: me };

export const seedRecipients: Recipient[] = [
  { id: "sarah", name: "Sarah", handle: "@sarahsdesign", avatar: sarah },
  { id: "pavlo", name: "Pavlo", handle: "@designwithpavlo", avatar: pavlo },
  { id: "jordan", name: "Jordan", handle: "@jordan.creative", avatar: jordan },
  { id: "chris", name: "Chris", handle: "@chrisgraphics", avatar: chris },
  { id: "emily", name: "Emily", handle: "@emilyartist", avatar: emily },
  { id: "taylor", name: "Taylor", handle: "@taylorcreates", avatar: taylor },
];

export const accounts: Account[] = [
  { id: "gigi", name: "Gigi Hadid", bank: "Chase 2983", avatar: gigi },
  { id: "bella", name: "Bella Hadid", bank: "Mastercard 9283", avatar: bella },
  { id: "me-main", name: "Fortune · Main", bank: "USD 7642", avatar: me, mine: true },
  { id: "me-save", name: "Fortune · Savings", bank: "USD 5123", avatar: me, mine: true },
];
