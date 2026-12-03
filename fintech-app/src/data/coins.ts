export type Coin = {
  id: string;
  symbol: string;
  name: string;
  /** Indicative USD price. These are demo figures, not live market data. */
  price: number;
  change24h: number;
  marketCap: number;
  volume24h: number;
  high24h: number;
  low24h: number;
  ath: number;
  supply: number;
  rank: number;
  /** Share of recent trades that were buys, for the sentiment bar. */
  buyShare: number;
  color: string;
  glyph: string;
  address: string;
  about: string;
  /** How much of this coin the wallet starts with. */
  holdings: number;
  decimals: number;
};

export const coins: Coin[] = [
  {
    id: "bitcoin",
    symbol: "BTC",
    name: "Bitcoin",
    price: 97420,
    change24h: 2.14,
    marketCap: 1_930_000_000_000,
    volume24h: 38_400_000_000,
    high24h: 98_210,
    low24h: 95_040,
    ath: 109_000,
    supply: 19_800_000,
    rank: 1,
    buyShare: 58,
    color: "#f7931a",
    glyph: "₿",
    address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
    about: "The first and largest cryptocurrency, a peer-to-peer digital asset with a fixed supply of 21 million coins.",
    holdings: 0.0412,
    decimals: 6,
  },
  {
    id: "ethereum",
    symbol: "ETH",
    name: "Ethereum",
    price: 3610,
    change24h: -0.82,
    marketCap: 435_000_000_000,
    volume24h: 17_200_000_000,
    high24h: 3_690,
    low24h: 3_560,
    ath: 4_870,
    supply: 120_500_000,
    rank: 2,
    buyShare: 47,
    color: "#627eea",
    glyph: "Ξ",
    address: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    about: "A programmable blockchain that runs smart contracts and powers most decentralised apps and tokens.",
    holdings: 0.85,
    decimals: 6,
  },
  {
    id: "tether",
    symbol: "USDT",
    name: "Tether",
    price: 1,
    change24h: 0.01,
    marketCap: 120_000_000_000,
    volume24h: 62_000_000_000,
    high24h: 1.001,
    low24h: 0.999,
    ath: 1.32,
    supply: 120_000_000_000,
    rank: 3,
    buyShare: 50,
    color: "#26a17b",
    glyph: "₮",
    address: "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE",
    about: "A stablecoin designed to hold a value of one US dollar, widely used to move money between exchanges.",
    holdings: 420,
    decimals: 2,
  },
  {
    id: "solana",
    symbol: "SOL",
    name: "Solana",
    price: 188,
    change24h: 4.62,
    marketCap: 88_000_000_000,
    volume24h: 4_900_000_000,
    high24h: 191.4,
    low24h: 177.2,
    ath: 263,
    supply: 468_000_000,
    rank: 5,
    buyShare: 63,
    color: "#9945ff",
    glyph: "◎",
    address: "7EcDhSYGxXyscszYEp35KHN8vvw3svAuLKTzXwCFLtV",
    about: "A fast, low-fee blockchain built for high-throughput payments and applications.",
    holdings: 6.2,
    decimals: 4,
  },
  {
    id: "bnb",
    symbol: "BNB",
    name: "BNB",
    price: 712,
    change24h: 0.94,
    marketCap: 103_000_000_000,
    volume24h: 1_800_000_000,
    high24h: 718,
    low24h: 701,
    ath: 793,
    supply: 145_000_000,
    rank: 4,
    buyShare: 54,
    color: "#f3ba2f",
    glyph: "B",
    address: "bnb1grpf0955h0ykzq3ar5nmum7y6gdfl6lxfn46h2",
    about: "The native coin of the BNB Chain, used for network fees and across the Binance ecosystem.",
    holdings: 0,
    decimals: 4,
  },
  {
    id: "xrp",
    symbol: "XRP",
    name: "XRP",
    price: 2.31,
    change24h: -2.35,
    marketCap: 132_000_000_000,
    volume24h: 5_600_000_000,
    high24h: 2.42,
    low24h: 2.27,
    ath: 3.4,
    supply: 57_000_000_000,
    rank: 6,
    buyShare: 41,
    color: "#23292f",
    glyph: "✕",
    address: "rEb8TK3gBgk5auZkwc6sHnwrGVJH8DuaLh",
    about: "A digital asset built for fast, low-cost cross-border payments between banks and providers.",
    holdings: 150,
    decimals: 2,
  },
  {
    id: "cardano",
    symbol: "ADA",
    name: "Cardano",
    price: 0.92,
    change24h: 1.38,
    marketCap: 33_000_000_000,
    volume24h: 880_000_000,
    high24h: 0.94,
    low24h: 0.89,
    ath: 3.1,
    supply: 36_000_000_000,
    rank: 9,
    buyShare: 56,
    color: "#0033ad",
    glyph: "₳",
    address: "addr1qxck4n3z9v8w7lm5hq2r6y0s8dfa4pt3ul9e7c2kx",
    about: "A proof-of-stake blockchain developed through peer-reviewed research.",
    holdings: 0,
    decimals: 2,
  },
  {
    id: "dogecoin",
    symbol: "DOGE",
    name: "Dogecoin",
    price: 0.38,
    change24h: 6.1,
    marketCap: 56_000_000_000,
    volume24h: 3_100_000_000,
    high24h: 0.39,
    low24h: 0.35,
    ath: 0.73,
    supply: 147_000_000_000,
    rank: 8,
    buyShare: 66,
    color: "#c2a633",
    glyph: "Ð",
    address: "D8vFz4p1L1mXkG7QeoPtBfW2uYhN5cJrTa",
    about: "Started as a joke in 2013 and grew into one of the most traded coins in the world.",
    holdings: 1200,
    decimals: 2,
  },
  {
    id: "tron",
    symbol: "TRX",
    name: "TRON",
    price: 0.27,
    change24h: -0.4,
    marketCap: 23_000_000_000,
    volume24h: 640_000_000,
    high24h: 0.275,
    low24h: 0.266,
    ath: 0.43,
    supply: 86_000_000_000,
    rank: 10,
    buyShare: 49,
    color: "#eb0029",
    glyph: "T",
    address: "TLa2f6VPqDgRE67v1736s7bJ8Ca72p8Uq4",
    about: "A blockchain focused on cheap, fast stablecoin transfers and content sharing.",
    holdings: 0,
    decimals: 2,
  },
  {
    id: "litecoin",
    symbol: "LTC",
    name: "Litecoin",
    price: 104,
    change24h: 1.05,
    marketCap: 7_800_000_000,
    volume24h: 520_000_000,
    high24h: 106,
    low24h: 102,
    ath: 410,
    supply: 75_000_000,
    rank: 20,
    buyShare: 53,
    color: "#345d9d",
    glyph: "Ł",
    address: "ltc1qg9stkxrszkdqsuj92lm4c7akvk36zvhqw7p6ck",
    about: "One of the earliest Bitcoin spin-offs, designed for quicker confirmations and low fees.",
    holdings: 0,
    decimals: 4,
  },
];

export const coinById = (id: string) => coins.find((c) => c.id === id);

export type Range = "1D" | "1W" | "1M" | "1Y";
export const ranges: Range[] = ["1D", "1W", "1M", "1Y"];

const points: Record<Range, number> = { "1D": 48, "1W": 56, "1M": 60, "1Y": 80 };
/** How far each range drifted, as a multiple of the 24h move. */
const drift: Record<Range, number> = { "1D": 1, "1W": 2.6, "1M": -1.8, "1Y": 11 };
/** How many hours each point is apart, for the scrub label. */
export const hoursPerPoint: Record<Range, number> = { "1D": 0.5, "1W": 3, "1M": 12, "1Y": 109.5 };

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** A repeatable price history that always ends at the coin's current price. */
export function priceSeries(coin: Coin, range: Range): number[] {
  const n = points[range];
  const rand = rng(hash(coin.id + range));
  const vol = coin.id === "tether" ? 0.0004 : Math.min(0.03, 0.006 + Math.abs(coin.change24h) / 220);
  const walk: number[] = [0];
  for (let i = 1; i < n; i++) walk.push(walk[i - 1] + (rand() - 0.5) * 2 * vol);
  const trend = Math.log(1 + (coin.change24h * drift[range]) / 100);
  const last = walk[n - 1];
  return walk.map((w, i) => {
    const t = i / (n - 1);
    const bridged = w - last * t - trend * (1 - t);
    return coin.price * Math.exp(bridged);
  });
}

/** Bars for the 24h volume strip. */
export function volumeBars(coin: Coin, count = 24): number[] {
  const rand = rng(hash(coin.id + "vol"));
  return Array.from({ length: count }, () => 0.25 + rand() * 0.75);
}

/** Moves over each range, in percent, taken from the same series the chart draws. */
export function performance(coin: Coin): { range: Range; pct: number }[] {
  return ranges.map((range) => {
    const s = priceSeries(coin, range);
    return { range, pct: ((s[s.length - 1] - s[0]) / s[0]) * 100 };
  });
}

export function compact(n: number) {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(n);
}

/** 97,420 · 188.40 · 2.31 · 0.38 · 0.0412 — as many decimals as the size of the price calls for. */
export function priceText(n: number) {
  if (n >= 100) return n.toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (n >= 1) return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 });
}
