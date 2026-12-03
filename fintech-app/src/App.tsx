import { useState } from "react";
import { motion } from "framer-motion";
import { PhoneFrame } from "@/components/phone/PhoneFrame";
import { ScreenSwitcher, type ScreenKey } from "@/components/ScreenSwitcher";
import type { NavKey } from "@/components/phone/BottomNav";
import { recipients, type Recipient } from "@/data/people";
import { useFitScale } from "@/lib/useFitScale";
import { HomeScreen } from "@/screens/home/HomeScreen";
import { CardsScreen } from "@/screens/cards/CardsScreen";
import { RecipientsScreen } from "@/screens/recipients/RecipientsScreen";
import { SendScreen } from "@/screens/send/SendScreen";
import { SuccessScreen } from "@/screens/success/SuccessScreen";

const PHONE_W = 414;
const PHONE_H = 868;

export default function App() {
  const [screen, setScreen] = useState<ScreenKey>("home");
  const [recipient, setRecipient] = useState<Recipient>(recipients[1]);
  const [amount, setAmount] = useState(286);
  const scale = useFitScale(PHONE_H, 110);

  const navigate = (key: NavKey) => setScreen(key);

  return (
    <main className="stage">
      <ScreenSwitcher active={screen} onChange={setScreen} />

      <div style={{ width: PHONE_W * scale, height: PHONE_H * scale }}>
        <div style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}>
          <PhoneFrame>
            <motion.div
              key={screen}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.18 }}
            >
              {screen === "home" && (
                <HomeScreen onSend={() => setScreen("recipients")} onNavigate={navigate} />
              )}
              {screen === "cards" && <CardsScreen onNavigate={navigate} />}
              {screen === "recipients" && (
                <RecipientsScreen
                  onPick={(r) => {
                    setRecipient(r);
                    setScreen("send");
                  }}
                />
              )}
              {screen === "send" && (
                <SendScreen
                  recipient={recipient}
                  onConfirm={(a) => {
                    setAmount(a);
                    setScreen("success");
                  }}
                />
              )}
              {screen === "success" && (
                <SuccessScreen
                  amount={amount}
                  recipient={recipient}
                  onClose={() => setScreen("home")}
                />
              )}
            </motion.div>
          </PhoneFrame>
        </div>
      </div>
    </main>
  );
}
