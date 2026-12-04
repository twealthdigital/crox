import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BottomNav, type NavKey } from "@/components/phone/BottomNav";
import { PageLoader } from "@/components/CroxLoader";
import { DRAWER_SPRING, FlowDrawer } from "@/components/FlowDrawer";
import { DrawerContext } from "@/state/drawer";
import { SamsungKeyboard } from "@/components/keyboard/SamsungKeyboard";
import type { Recipient } from "@/data/people";
import { seedRecipients } from "@/data/people";
import { newReceipt, type Draft, type Receipt } from "@/state/flow";
import { StoreProvider, useStore, type Mode } from "@/state/store";
import { HomeScreen } from "@/screens/home/HomeScreen";
import { SplashScreen } from "@/screens/splash/SplashScreen";

type ScreenKey =
  | "home"
  | "cards"
  | "transfer"
  | "coin"
  | "recipients"
  | "send"
  | "swap"
  | "review"
  | "pin"
  | "processing"
  | "success";

// Every screen except Home is fetched on first visit. If the fetch is slow, the Crox loader covers the gap.
const loaders = {
  cards: () => import("@/screens/cards/CardsScreen"),
  transfer: () => import("@/screens/transfer/TransferScreen"),
  coin: () => import("@/screens/coin/CoinScreen"),
  recipients: () => import("@/screens/recipients/RecipientsScreen"),
  send: () => import("@/screens/send/SendScreen"),
  swap: () => import("@/screens/swap/SwapScreen"),
  review: () => import("@/screens/review/ReviewScreen"),
  pin: () => import("@/screens/pin/PinScreen"),
  processing: () => import("@/screens/processing/ProcessingScreen"),
  success: () => import("@/screens/success/SuccessScreen"),
};
type LazyKey = keyof typeof loaders;
type Loaded = { [K in LazyKey]?: Awaited<ReturnType<(typeof loaders)[K]>> };

const loaded: Loaded = {};
const inflight = new Map<LazyKey, Promise<void>>();
const isLazy = (k: ScreenKey): k is LazyKey => k in loaders;

function load(key: LazyKey) {
  if (loaded[key]) return Promise.resolve();
  let p = inflight.get(key);
  if (!p) {
    p = loaders[key]()
      .then((m) => {
        (loaded as Record<string, unknown>)[key] = m;
      })
      .finally(() => inflight.delete(key));
    inflight.set(key, p);
  }
  return p;
}

/** The loader only appears if a page takes longer than this to arrive… */
const SLOW_AFTER_MS = 150;
/** …and once it appears it stays long enough to read as a loading state, not a flicker. */
const MIN_SHOW_MS = 800;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Tab order drives slide direction: moving right slides pages left, and vice versa.
const tabOrder: Partial<Record<ScreenKey, number>> = { transfer: 0, home: 1, cards: 2 };
const isTab = (k: ScreenKey): k is NavKey => k in tabOrder;
const needsDraft = (k: ScreenKey) => k === "review" || k === "pin" || k === "processing" || k === "success";

const slide = {
  enter: (d: number) => (d === 0 ? { opacity: 0 } : { x: d > 0 ? "100%" : "-100%" }),
  center: { x: 0, opacity: 1 },
  exit: (d: number) => (d === 0 ? { opacity: 0 } : { x: d > 0 ? "-28%" : "28%", opacity: 0.4 }),
};

function Shell() {
  const { completeTransfer, completeSwap, unread, clearUnread } = useStore();
  const [screen, setScreen] = useState<ScreenKey>("home");
  const [mode, setMode] = useState<Mode>("send");
  const [recipient, setRecipient] = useState<Recipient>(seedRecipients[1]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const [dir, setDir] = useState(0);
  const [overlay, setOverlay] = useState(false);
  const [drawer, setDrawer] = useState({ open: false, hideBack: false, newCount: 0 });
  const [covering, setCovering] = useState(false);
  const closeDrawer = useCallback(() => setDrawer((d) => ({ ...d, open: false })), []);
  const openDrawer = (hideBack: boolean) => {
    setDrawer({ open: true, hideBack, newCount: unread });
    setCovering(true);
    clearUnread();
  };
  const [loaderOn, setLoaderOn] = useState(false);
  const [focusCard, setFocusCard] = useState<string | null>(null);
  const [coinId, setCoinId] = useState("bitcoin");
  /** Which currencies the swap page opens with (Buy and Swap on a coin set this). */
  const [swapPair, setSwapPair] = useState<{ from: string; to: string } | null>(null);
  const current = useRef<ScreenKey>("home");
  const idx = useRef(0); // position in our own history, so Back knows whether there is anywhere to go
  const busy = useRef(false);
  const finished = useRef(false);

  const show = useCallback((next: ScreenKey) => {
    const from = current.current;
    const d = isTab(from) && isTab(next) ? Math.sign(tabOrder[next]! - tabOrder[from]!) : 0;
    current.current = next;
    setOverlay(false);
    closeDrawer();
    setDir(d);
    setScreen(next);
  }, [closeDrawer]);

  /** Makes sure the page's code is here. Shows the loader only when that takes a while. */
  const ensure = useCallback(async (key: ScreenKey) => {
    if (!isLazy(key) || loaded[key]) return;
    const p = load(key);
    let arrived = false;
    void p.then(() => (arrived = true)).catch(() => {});
    await Promise.race([p, sleep(SLOW_AFTER_MS)]);
    if (arrived) return;
    setLoaderOn(true);
    const t0 = performance.now();
    await p;
    const rest = MIN_SHOW_MS - (performance.now() - t0);
    if (rest > 0) await sleep(rest);
  }, []);

  const go = useCallback(
    async (key: ScreenKey, how: "push" | "replace" = "push") => {
      if (busy.current) return;
      busy.current = true;
      try {
        await ensure(key);
      } catch {
        setLoaderOn(false); // couldn't fetch the page (offline?) — stay where we are
        busy.current = false;
        return;
      }
      idx.current += how === "push" ? 1 : 0;
      window.history[how === "push" ? "pushState" : "replaceState"]({ screen: key, idx: idx.current }, "");
      show(key);
      setLoaderOn(false);
      busy.current = false;
    },
    [ensure, show],
  );

  useEffect(() => {
    window.history.replaceState({ screen: "home", idx: 0 }, "");
    const onPop = async (e: PopStateEvent) => {
      const key = (e.state?.screen as ScreenKey) ?? "home";
      idx.current = e.state?.idx ?? 0;
      try {
        await ensure(key);
      } catch {
        setLoaderOn(false);
        return;
      }
      show(key);
      setLoaderOn(false);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [ensure, show]);

  // A finished transfer can't be re-entered with the browser's Back button.
  useEffect(() => {
    if (needsDraft(screen) && !draft) show("home");
  }, [screen, draft, show]);

  const goBack = useCallback(() => {
    if (idx.current > 0) window.history.back();
    else void go("home", "replace");
  }, [go]);

  const navigate = (key: NavKey) => {
    if (key === screen) return;
    if (key !== "cards") setFocusCard(null);
    void go(key);
  };

  /** Opens Swap, optionally with a currency pair already chosen. */
  const openSwap = (pair?: { from: string; to: string }) => {
    setSwapPair(pair ?? null);
    void go("swap");
  };

  const toPin = useCallback(() => void go("pin"), [go]);
  const toProcessing = useCallback(() => void go("processing", "replace"), [go]);

  const finish = useCallback(() => {
    if (!draft || finished.current) return;
    finished.current = true;
    if (draft.kind === "swap") completeSwap(draft.from, draft.to, draft.amount, draft.receive);
    else completeTransfer(draft.kind, draft.amount, draft.recipient);
    setReceipt(newReceipt());
    void go("success", "replace");
  }, [draft, completeSwap, completeTransfer, go]);

  const startDraft = (d: Draft) => {
    finished.current = false;
    setDraft(d);
    void go("review");
  };

  const leaveSuccess = (to: ScreenKey) => {
    void go(to, "replace").then(() => setDraft(null));
  };

  return (
    <main className="app">
      <DrawerContext.Provider value={{ covering, openDrawer }}>
      {/* The whole page slides left while a header's notifications drawer is out */}
      <motion.div
        className={drawer.open ? "pointer-events-none absolute inset-0" : "absolute inset-0"}
        animate={{ x: drawer.open ? "-90%" : 0 }}
        transition={DRAWER_SPRING}
      >
      <AnimatePresence initial={false} custom={dir}>
        <motion.div
          key={screen}
          className="absolute inset-0"
          custom={dir}
          variants={slide}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: dir === 0 ? 0.18 : 0.46, ease: [0.32, 0.72, 0, 1] }}
        >
          {screen === "home" && (
            <HomeScreen
              onSend={() => {
                setMode("send");
                void go("recipients");
              }}
              onRequest={() => {
                setMode("request");
                void go("recipients");
              }}
              onSwap={() => openSwap()}
              onOverlay={setOverlay}
              onPickRecipient={(r) => {
                setMode("send");
                setRecipient(r);
                void go("send");
              }}
              onOpenCard={(id) => {
                setFocusCard(id);
                void go("cards");
              }}
            />
          )}
          {screen === "cards" && loaded.cards && <loaded.cards.CardsScreen focusId={focusCard} />}
          {screen === "transfer" && loaded.transfer && (
            <loaded.transfer.TransferScreen
              onOpenCoin={(id) => {
                setCoinId(id);
                void go("coin");
              }}
              onScanned={(r) => {
                setMode("send");
                setRecipient(r);
                void go("send");
              }}
              onBack={goBack}
            />
          )}
          {screen === "coin" && loaded.coin && (
            <loaded.coin.CoinScreen
              coinId={coinId}
              onBack={goBack}
              onBuy={(symbol) => openSwap({ from: "USD", to: symbol })}
              onSwap={(symbol) => openSwap({ from: symbol, to: "USD" })}
              onSend={() => {
                setMode("send");
                void go("recipients");
              }}
            />
          )}
          {screen === "recipients" && loaded.recipients && (
            <loaded.recipients.RecipientsScreen
              mode={mode}
              onModeChange={setMode}
              onPick={(r) => {
                setRecipient(r);
                void go("send");
              }}
              onSwap={() => openSwap()}
              onBack={goBack}
            />
          )}
          {screen === "send" && loaded.send && (
            <loaded.send.SendScreen
              recipient={recipient}
              onRecipientChange={setRecipient}
              mode={mode}
              onModeChange={setMode}
              onBack={goBack}
              onConfirm={(amount) => startDraft({ kind: mode, amount, recipient })}
            />
          )}
          {screen === "swap" && loaded.swap && (
            <loaded.swap.SwapScreen
              initialFrom={swapPair?.from}
              initialTo={swapPair?.to}
              onBack={goBack}
              onConfirm={startDraft}
            />
          )}
          {screen === "review" && draft && loaded.review && (
            <loaded.review.ReviewScreen draft={draft} onBack={goBack} onConfirm={toPin} />
          )}
          {screen === "pin" && draft && loaded.pin && (
            <loaded.pin.PinScreen draft={draft} onBack={goBack} onSuccess={toProcessing} />
          )}
          {screen === "processing" && draft && loaded.processing && (
            <loaded.processing.ProcessingScreen draft={draft} onDone={finish} />
          )}
          {screen === "success" && draft && receipt && loaded.success && (
            <loaded.success.SuccessScreen
              draft={draft}
              receipt={receipt}
              onClose={() => leaveSuccess("home")}
              onAgain={() => {
                setMode("send");
                leaveSuccess("recipients");
              }}
            />
          )}
        </motion.div>
      </AnimatePresence>
      </motion.div>
      </DrawerContext.Provider>

      <FlowDrawer {...drawer} onClose={closeDrawer} onGone={() => setCovering(false)} />

      <AnimatePresence>
        {isTab(screen) && !overlay && !drawer.open && <BottomNav key="nav" active={screen} onNavigate={navigate} />}
      </AnimatePresence>

      <PageLoader show={loaderOn} />
    </main>
  );
}

export default function App() {
  const [booting, setBooting] = useState(true);
  const finishBoot = useCallback(() => setBooting(false), []);

  return (
    <StoreProvider>
      <Shell />
      <SamsungKeyboard />
      {booting && <SplashScreen onDone={finishBoot} />}
    </StoreProvider>
  );
}
