import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/base.css";
import "./styles/main.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Recording tools (custom cursor, auto tour, on screen keyboard). They load only with ?demo in the
// address. To remove them, delete src/demo. This still builds without the folder.
const demo = import.meta.glob<{ start: () => void }>("./demo/index.tsx");
if (new URLSearchParams(window.location.search).has("demo")) void demo["./demo/index.tsx"]?.().then((m) => m.start());
