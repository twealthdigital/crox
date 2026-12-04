/**
 * Recording tools for making videos of the app.
 *   ?demo          custom cursor + keyboard, and the tour plays by itself
 *   ?demo=manual   custom cursor + keyboard, you drive with your own mouse
 * While recording: press Escape to stop the tour, press R to replay from the start.
 */
import { createRoot } from "react-dom/client";
import { SamsungKeyboard } from "./keyboard/SamsungKeyboard";
import { createCursor } from "./cursor";
import { runTour } from "./tour";
import "./demo.css";

export function start() {
  const host = document.createElement("div");
  document.body.appendChild(host);
  createRoot(host).render(<SamsungKeyboard />);

  const cursor = createCursor();
  const stop = new AbortController();
  window.addEventListener("keydown", (e) => {
    if (!e.isTrusted) return;
    if (e.key === "Escape") {
      stop.abort();
      cursor.release();
    }
    if (e.key.toLowerCase() === "r" && !(document.activeElement instanceof HTMLInputElement)) window.location.reload();
  });

  if (new URLSearchParams(window.location.search).get("demo") === "manual") return;
  cursor.auto(true);
  runTour(cursor, stop.signal)
    .catch((err) => !stop.signal.aborted && console.error("Demo tour stopped:", err))
    .finally(() => cursor.auto(false));
}
