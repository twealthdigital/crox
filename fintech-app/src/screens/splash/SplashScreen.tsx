import { useEffect, useId, useState } from "react";

/**
 * Crox splash / loading screen.
 *
 * Sequence (ms):
 *   0    – 1000  C zooms in
 *   200  – 1500  X rolls in from the right, like a tire, and settles in the middle of the C
 *   1500 – 2250  X "jams" (rapid vibration)
 *   2250 – 2650  short pause
 *   2650 – 4350  X rolls out to the right, revealing "rox" (lowercase, solid white) behind it
 *   4350 – 5000  hold on the full wordmark
 *   5000 – 5500  fade out into the app
 *
 * The animation is driven by a single time value so every element stays in
 * perfect sync (the rolling rotation is always tied to the distance travelled).
 */

const LIME = "#B6FF1A";
const BG = "#0A0A0F";
const WHITE = "#FFFFFF";

const CY = 256; // vertical centre of the logo artwork
const C_CX = 256; // centre of the C (and of the X when it sits inside it)
const START_X = 1500; // where the X starts, off-screen right
const HOME_X = 916; // where the X ends up in the full wordmark
const WORD_CX = 585; // horizontal centre of the full wordmark
// Whole turns only, so the X always lands upright (it is symmetric every 180°).
const TURNS_IN = 2; // full rotations while rolling in
const TURNS_OUT = 1; // full rotations while rolling out

const K_IN = 1.9; // camera zoom while the C + X are close up
const K_OUT = 0.95; // camera zoom for the final wordmark
const K_START = 0.35;

const T = {
  zoomEnd: 1000,
  rollInStart: 200,
  rollInEnd: 1500,
  jamEnd: 2250,
  rollOutStart: 2650,
  rollOutEnd: 4350,
  fadeStart: 5000,
  end: 5500,
};

const BAR1 =
  "340.1,92.7 401.7,189.5 291.4,248.9 248.9,291.4 171.9,419.3 110.3,322.5 220.6,263.1 263.1,220.6";
const BAR2 =
  "340.1,419.3 401.7,322.5 291.4,263.1 248.9,220.6 171.9,92.7 110.3,189.5 220.6,248.9 263.1,291.4";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeOutQuad = (t: number) => 1 - (1 - t) * (1 - t);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function frame(t: number) {
  // ---- camera -------------------------------------------------------
  const zoom = easeOutCubic(clamp(t / T.zoomEnd));
  const out = easeInOutCubic(clamp((t - T.rollOutStart) / (T.rollOutEnd - T.rollOutStart)));
  const kIn = lerp(K_START, K_IN, zoom);
  const k = t < T.rollOutStart ? kIn : lerp(K_IN, K_OUT, out);
  const camX = lerp(C_CX, WORD_CX, out);

  // ---- X position + rotation (rotation is proportional to distance rolled) ----
  const inP = easeOutQuad(clamp((t - T.rollInStart) / (T.rollInEnd - T.rollInStart)));
  let xc = lerp(START_X, C_CX, inP);
  let rot = -360 * TURNS_IN * ((START_X - xc) / (START_X - C_CX));
  if (t >= T.rollOutStart) {
    xc = lerp(C_CX, HOME_X, out);
    rot = -360 * TURNS_IN + 360 * TURNS_OUT * ((xc - C_CX) / (HOME_X - C_CX));
  }

  // ---- jam / vibrate ------------------------------------------------
  const tj = t - T.rollInEnd;
  let env = 0;
  if (tj > 0 && tj < T.jamEnd - T.rollInEnd) {
    const attack = clamp(tj / 70);
    const release = 1 - clamp((tj - 520) / 230);
    env = attack * release;
  }
  const jx = env * (Math.sin(tj * 0.11) * 6 + Math.sin(tj * 0.29) * 3);
  const jy = env * (Math.sin(tj * 0.19 + 1) * 5 + Math.sin(tj * 0.37) * 2);
  const jr = env * Math.sin(tj * 0.33) * 6;

  // ---- reveal "rox" behind the X as it rolls out ---------------------
  let reveal = -Infinity;
  if (t >= T.rollOutStart) reveal = out >= 1 ? Infinity : xc - 105;

  return {
    k,
    camX,
    xc,
    rot,
    jx,
    jy,
    jr,
    sceneShakeX: jx * 0.45,
    sceneShakeY: jy * 0.45,
    reveal,
    cOpacity: clamp(t / 350),
    xOpacity: t >= T.rollInStart ? 1 : 0,
    fade: t < T.fadeStart ? 1 : 1 - clamp((t - T.fadeStart) / (T.end - T.fadeStart)),
  };
}

export function SplashScreen({ onDone }: { onDone: () => void }) {
  const [t, setT] = useState(0);
  const uid = useId().replace(/:/g, "");
  const maskId = `crox-c-mask-${uid}`;
  const clipId = `crox-reveal-${uid}`;

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setT(T.rollOutEnd);
      const id = window.setTimeout(onDone, 900);
      return () => window.clearTimeout(id);
    }

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      if (elapsed >= T.end) {
        setT(T.end);
        onDone();
        return;
      }
      setT(elapsed);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  const f = frame(t);
  const xTransform = `translate(${f.xc + f.jx} ${CY + f.jy}) rotate(${f.rot + f.jr}) translate(${-C_CX} ${-CY})`;
  const sceneTransform = `translate(${550 + f.sceneShakeX * f.k} ${300 + f.sceneShakeY * f.k}) scale(${f.k}) translate(${-f.camX} ${-CY})`;
  const revealEdge = Number.isFinite(f.reveal) ? f.reveal : f.reveal > 0 ? 5000 : -5000;

  return (
    <div
      onClick={onDone}
      role="img"
      aria-label="Crox"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        background: BG,
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: f.fade,
        pointerEvents: f.fade < 1 ? "none" : "auto",
      }}
    >
      <svg
        viewBox="0 0 1100 600"
        style={{ width: "min(100vw, 1100px)", height: "auto", overflow: "visible" }}
      >
        <defs>
          {/* lets the X cut cleanly through the C, whatever is behind it */}
          <mask id={maskId} maskUnits="userSpaceOnUse" x="-3000" y="-3000" width="8000" height="8000">
            <rect x="-3000" y="-3000" width="8000" height="8000" fill="#fff" />
            <g
              transform={xTransform}
              fill="#000"
              stroke="#000"
              strokeWidth={18}
              strokeLinejoin="round"
            >
              <polygon points={BAR1} />
              <polygon points={BAR2} />
            </g>
          </mask>
          <clipPath id={clipId}>
            <rect x={-3000} y={-3000} width={Math.max(0, revealEdge + 3000)} height={6000} />
          </clipPath>
        </defs>

        <g transform={sceneTransform}>
          {/* C */}
          <g mask={`url(#${maskId})`} opacity={f.cOpacity}>
            <path
              d="M333.1 164.1 A120 120 0 1 0 333.1 347.9"
              fill="none"
              stroke={LIME}
              strokeWidth={56}
              strokeLinecap="butt"
            />
          </g>

          {/* r + o — lowercase, solid white, revealed as the X rolls away */}
          <g clipPath={`url(#${clipId})`}>
            <g fill="none" stroke={WHITE} strokeWidth={50}>
              {/* r */}
              <g transform="translate(420 0)">
                <line x1={0} y1={419} x2={0} y2={229} />
                <path d="M0 300 C0 264 14 254 50 254 L84 254" />
              </g>
              {/* o */}
              <circle cx={640} cy={324} r={70} />
            </g>
          </g>

          {/* X */}
          <g transform={xTransform} opacity={f.xOpacity} fill={LIME}>
            <polygon points={BAR1} />
            <polygon points={BAR2} />
          </g>
        </g>
      </svg>
    </div>
  );
}
