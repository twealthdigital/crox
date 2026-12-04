/** A drawn mouse cursor that changes shape for whatever is under it. */
type Shape = "arrow" | "pointer" | "text" | "grab" | "grabbing";

const skin = 'fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
// Each drawing is offset so that its hot spot sits exactly on the pointer position.
const art: Record<Shape, string> = {
  arrow: `<svg data-for="arrow" width="30" height="30" viewBox="0 0 24 24" style="left:-4px;top:-3px"><path ${skin} d="M3 2.5 L3 19.5 L7.6 15.6 L10.4 21.5 L13.8 19.9 L11 14.2 L17 14 Z"/></svg>`,
  pointer: `<svg data-for="pointer" width="32" height="32" viewBox="0 0 24 24" style="left:-12px;top:-3px"><path ${skin} d="M9 2.5c1 0 1.7.8 1.7 1.8V10l7 1.4c1.3.3 2.100 1.400 1.900 2.700l-.9 5.300c-.2 1.300-1.200 2.100-2.500 2.100h-5.600c-.8 0-1.500-.4-2-1L4 15.200c-.6-.8-.5-1.800.3-2.400.7-.5 1.600-.4 2.200.2l.8.9V4.300c0-1 .7-1.8 1.700-1.800Z"/></svg>`,
  text: `<svg data-for="text" width="28" height="28" viewBox="0 0 24 24" style="left:-14px;top:-14px"><path fill="none" stroke="#111" stroke-width="4" stroke-linecap="round" d="M8 3c2.500 0 4 1 4 3v12c0 2-1.500 3-4 3M16 3c-2.500 0-4 1-4 3M16 21c-2.500 0-4-1-4-3M9.500 12h5"/><path fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" d="M8 3c2.500 0 4 1 4 3v12c0 2-1.500 3-4 3M16 3c-2.500 0-4 1-4 3M16 21c-2.500 0-4-1-4-3M9.500 12h5"/></svg>`,
  grab: `<svg data-for="grab" width="34" height="34" viewBox="0 0 24 24" style="left:-17px;top:-17px"><path ${skin} d="M7 12V6.500a1.500 1.500 0 0 1 3 0V5a1.500 1.500 0 0 1 3 0v1a1.500 1.500 0 0 1 3 0v2a1.500 1.500 0 0 1 3 0v7c0 3.600-2.400 6.500-6 6.500h-1c-2 0-3.300-.8-4.500-2.300L3.800 14.500c-.7-.9-.5-2 .3-2.500.8-.6 1.700-.4 2.300.3Z"/><path stroke="#111" stroke-width="1.4" d="M10 6.500V11M13 6V11M16 8v3.500"/></svg>`,
  grabbing: `<svg data-for="grabbing" width="34" height="34" viewBox="0 0 24 24" style="left:-17px;top:-17px"><path ${skin} d="M7 11V9.500a1.500 1.500 0 0 1 3 0V9a1.500 1.500 0 0 1 3 0v.500a1.500 1.500 0 0 1 3 0V10a1.500 1.500 0 0 1 3 0v5c0 3.600-2.400 6-6 6h-1c-3.300 0-6-2.400-6-5.500V13a1.500 1.500 0 0 1 1-1.400Z"/><path stroke="#111" stroke-width="1.4" d="M10 9.500V12M13 9.500V12M16 10.500V12.500"/></svg>`,
};

export function createCursor() {
  const el = document.createElement("div");
  el.className = "demo-cursor";
  el.dataset.shape = "arrow";
  el.innerHTML = Object.values(art).join("");
  document.body.appendChild(el);

  const pos = { x: window.innerWidth * 0.72, y: window.innerHeight * 0.62 };
  let down = false;
  let auto = false;
  let forced: Shape | null = null;

  const shapeAt = (): Shape => {
    if (forced) return forced;
    const t = document.elementFromPoint(pos.x, pos.y);
    if (t?.closest("[data-confirm-thumb], [data-chart]")) return down ? "grabbing" : "grab";
    if (t?.closest("input, textarea")) return "text";
    if (t?.closest("button, a, label, [role=button], [role=tab], [role=switch]")) return "pointer";
    return "arrow";
  };
  const paint = () => {
    el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
    el.dataset.shape = shapeAt();
    el.classList.toggle("is-down", down);
  };
  const loop = () => {
    paint();
    requestAnimationFrame(loop);
  };
  loop();

  const ripple = () => {
    const r = document.createElement("span");
    r.className = "demo-ripple";
    r.style.left = `${pos.x}px`;
    r.style.top = `${pos.y}px`;
    document.body.appendChild(r);
    window.setTimeout(() => r.remove(), 520);
  };

  // Your own mouse drives the cursor whenever the tour isn't.
  window.addEventListener("pointermove", (e) => {
    if (auto || !e.isTrusted) return;
    pos.x = e.clientX;
    pos.y = e.clientY;
  });
  window.addEventListener("pointerdown", (e) => {
    if (auto || !e.isTrusted) return;
    down = true;
    ripple();
  });
  window.addEventListener("pointerup", (e) => {
    if (!auto && e.isTrusted) down = false;
  });

  return {
    pos,
    ripple,
    auto: (v: boolean) => (auto = v),
    press: (v: boolean) => (down = v),
    force: (s: Shape | null) => (forced = s),
    release: () => {
      auto = false;
      down = false;
      forced = null;
    },
  };
}

export type Cursor = ReturnType<typeof createCursor>;
