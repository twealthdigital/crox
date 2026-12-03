import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { NavKey } from "@/components/phone/BottomNav";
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

function Shell() {
  const { completeTransfer } = useStore();
  const [screen, setScreen] = useState<ScreenKey>("home");
  const [mode, setMode] = useState<Mode>("send");
  const [recipient, setRecipient] = useState<Recipient>(seedRecipients[1]);
  const [amount, setAmount] = useState(0);

  const go = useCallback((key: ScreenKey) => {
    window.history.pushState({ screen: key }, "");
    setScreen(key);
  }, []);

  useEffect(() => {
    window.history.replaceState({ screen: "home" }, "");
    const onPop = (e: PopStateEvent) => setScreen((e.state?.screen as ScreenKey) ?? "home");
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const navigate = (key: NavKey) => go(key);

  return (
    <main className="app">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={screen}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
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
              onNavigate={navigate}
            />
          )}
          {screen === "cards" && <CardsScreen onNavigate={navigate} />}
          {screen === "recipients" && (
            <RecipientsScreen
              onNavigate={navigate}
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
