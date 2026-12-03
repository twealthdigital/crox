import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BottomNav, type NavKey } from "@/components/phone/BottomNav";
import type { Recipient } from "@/data/people";
import { seedRecipients } from "@/data/people";
import { StoreProvider, useStore, type Mode } from "@/state/store";
import { HomeScreen } from "@/screens/home/HomeScreen";
import { CardsScreen } from "@/screens/cards/CardsScreen";
import { RecipientsScreen } from "@/screens/recipients/RecipientsScreen";
import { SendScreen } from "@/screens/send/SendScreen";
import { SuccessScreen } from "@/screens/success/SuccessScreen";
import { SplashScreen } from "@/screens/splash/SplashScreen";

type ScreenKey = "home" | "cards" | "recipients" | "send" | "success";

// Tab order drives slide direction: moving right slides pages left, and vice versa.
const tabOrder: Partial<Record<ScreenKey, number>> = { recipients: 0, home: 1, cards: 2 };
const isTab = (k: ScreenKey): k is NavKey => k in tabOrder;

const slide = {
  enter: (d: number) => (d === 0 ? { opacity: 0 } : { x: d > 0 ? "100%" : "-100%" }),
  center: { x: 0, opacity: 1 },
  exit: (d: number) => (d === 0 ? { opacity: 0 } : { x: d > 0 ? "-28%" : "28%", opacity: 0.4 }),
};

function Shell() {
  const { completeTransfer } = useStore();
  const [screen, setScreen] = useState<ScreenKey>("home");
  const [mode, setMode] = useState<Mode>("send");
  const [recipient, setRecipient] = useState<Recipient>(seedRecipients[1]);
  const [amount, setAmount] = useState(0);

  const [dir, setDir] = useState(0);
  const [overlay, setOverlay] = useState(false);
  const [focusCard, setFocusCard] = useState<string | null>(null);
  const current = useRef<ScreenKey>("home");

  const show = useCallback((next: ScreenKey) => {
    const from = current.current;
    const d = isTab(from) && isTab(next) ? Math.sign(tabOrder[next]! - tabOrder[from]!) : 0;
    current.current = next;
    setOverlay(false);
    setDir(d);
    setScreen(next);
  }, []);

  const go = useCallback(
    (key: ScreenKey) => {
      window.history.pushState({ screen: key }, "");
      show(key);
    },
    [show],
  );

  useEffect(() => {
    window.history.replaceState({ screen: "home" }, "");
    const onPop = (e: PopStateEvent) => show((e.state?.screen as ScreenKey) ?? "home");
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [show]);

  const navigate = (key: NavKey) => {
    if (key === screen) return;
    if (key !== "cards") setFocusCard(null);
    go(key);
  };

  return (
    <main className="app">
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
                go("recipients");
              }}
              onRequest={() => {
                setMode("request");
                go("recipients");
              }}
              onOverlay={setOverlay}
              onPickRecipient={(r) => {
                setMode("send");
                setRecipient(r);
                go("send");
              }}
              onOpenCard={(id) => {
                setFocusCard(id);
                go("cards");
              }}
            />
          )}
          {screen === "cards" && <CardsScreen focusId={focusCard} />}
          {screen === "recipients" && (
            <RecipientsScreen
              onPick={(r) => {
                setRecipient(r);
                go("send");
              }}
            />
          )}
          {screen === "send" && (
            <SendScreen
              recipient={recipient}
              mode={mode}
              onModeChange={setMode}
              onBack={() => window.history.back()}
              onConfirm={(a) => {
                setAmount(a);
                completeTransfer(mode, a, recipient);
                go("success");
              }}
            />
          )}
          {screen === "success" && (
            <SuccessScreen
              amount={amount}
              recipient={recipient}
              mode={mode}
              onClose={() => go("home")}
            />
          )}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {isTab(screen) && !overlay && <BottomNav key="nav" active={screen} onNavigate={navigate} />}
      </AnimatePresence>
    </main>
  );
}

export default function App() {
  const [booting, setBooting] = useState(true);
  const finishBoot = useCallback(() => setBooting(false), []);

  return (
    <StoreProvider>
      <Shell />
      {booting && <SplashScreen onDone={finishBoot} />}
    </StoreProvider>
  );
}
