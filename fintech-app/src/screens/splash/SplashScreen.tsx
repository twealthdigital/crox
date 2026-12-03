import { useEffect, useId, useState } from "react";

/**
 * Crox splash / loading screen.
 *
 * Sequence (ms):
 *   0    – 700   C zooms in
 *   150  – 950   X shrinks down until it fits inside the C
 *   150  – 2300  X spins like a fan inside the C
 *   2300 – 3800  X drives out through the opening of the C, still rolling, and
 *               grows to the size of the lowercase "r" and "o", revealing them
 *   3800 – 4200  short hold on the full wordmark
 *   4200 – 5300  the lowercase x becomes a window: the camera dives into it, the
 *               x grows until it fills the whole screen and the home page shows
 *               through it, then the splash is removed
 *
 * The animation is driven by a single time value so every element stays in
 * perfect sync (the rolling rotation is always tied to the distance travelled).
 */

const LIME = "#22B573";
const BG = "#0A0A0F";
const WHITE = "#FFFFFF";

const CY = 256; // vertical centre of the logo artwork
const C_CX = 256; // centre of the C (and of the X when it sits inside it)
const HOME_X = 850; // where the (lowercase-sized) x ends up in the full wordmark
const HOME_Y = 324; // its centre line, so it sits on the same baseline as "r" and "o"
const X_SCALE_START = 1.15; // size of the X as it appears
const X_SCALE_FAN = 0.45; // small enough to spin inside the C without touching it
const X_SCALE_END = 0.582; // shrinks to the same height as "r" and "o"
const WORD_CX = 521; // horizontal centre of the full wordmark
// Whole turns only, so the X always lands upright (it is symmetric every 180°).
const TURNS = 6; // full rotations from first spin to final resting place

const K_IN = 1.9; // camera zoom while the C + X are close up
const K_OUT = 1.1; // camera zoom for the final wordmark
const K_START = 0.35;

const T = {
  zoomEnd: 700,
  shrinkStart: 150,
  shrinkEnd: 950,
  rollOutStart: 2300,
  rollOutEnd: 3800,
  expandStart: 4200,
  end: 5300,
};

// The x is a window onto the home page. Its centre crossing is a solid area of
// about this radius (in logo units), which is what finally covers the screen.
const X_CORE_R = 26;
const HOLE_OPEN = 0.8; // the opening is 80% of the x, leaving a green rim around it

const BAR1 =
  "340.1,92.7 401.7,189.5 291.4,248.9 248.9,291.4 171.9,419.3 110.3,322.5 220.6,263.1 263.1,220.6";
const BAR2 =
  "340.1,419.3 401.7,322.5 291.4,263.1 248.9,220.6 171.9,92.7 110.3,189.5 220.6,248.9 263.1,291.4";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeInOutQuart = (t: number) =>
  t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;

/** Camera zoom needed (relative to the wordmark view) for the x opening to cover the screen. */
function finalZoomFactor() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const pxPerUnit = Math.min(w, 1100) / 1100;
  const halfDiagonal = Math.hypot(w, h) / 2;
  const coreOnScreen = X_CORE_R * X_SCALE_END * HOLE_OPEN * K_OUT * pxPerUnit;
  return (halfDiagonal / coreOnScreen) * 1.12;
}

function frame(t: number) {
  // ---- camera -------------------------------------------------------
  const zoom = easeOutCubic(clamp(t / T.zoomEnd));
  const out = easeInOutCubic(clamp((t - T.rollOutStart) / (T.rollOutEnd - T.rollOutStart)));
  const kIn = lerp(K_START, K_IN, zoom);
  let k = t < T.rollOutStart ? kIn : lerp(K_IN, K_OUT, out);
  let camX = lerp(C_CX, WORD_CX, out);
  let camY = CY;

  // ---- expand: dive into the x until it fills the screen --------------
  const ex = clamp((t - T.expandStart) / (T.end - T.expandStart));
  // finish the dive a touch early so the screen is already fully open when the splash is removed
  const dive = easeInOutQuart(clamp(ex / 0.92));
  if (ex > 0) {
    k = K_OUT * Math.pow(finalZoomFactor(), dive);
    camX = lerp(WORD_CX, HOME_X, easeInOutCubic(clamp(ex * 1.6)));
    camY = lerp(CY, HOME_Y, easeInOutCubic(clamp(ex * 1.6)));
  }
  const hole = HOLE_OPEN * easeOutCubic(clamp(ex / 0.35));

  // ---- X size, position + rotation -----------------------------------
  // one continuous ease, so the fan spins up inside the C and settles as it parks
  const rot = 360 * TURNS * easeInOutCubic(clamp((t - T.shrinkStart) / (T.rollOutEnd - T.shrinkStart)));
  const shrink = easeInOutCubic(clamp((t - T.shrinkStart) / (T.shrinkEnd - T.shrinkStart)));
  const xc = lerp(C_CX, HOME_X, out);

  // ---- reveal "rox" behind the X as it rolls out ---------------------
  const scale = t < T.rollOutStart ? lerp(X_SCALE_START, X_SCALE_FAN, shrink) : lerp(X_SCALE_FAN, X_SCALE_END, out);
  const yc = lerp(CY, HOME_Y, out);
  let reveal = -Infinity;
  if (t >= T.rollOutStart) reveal = out >= 1 ? Infinity : xc - 105 * scale;

  return {
    k,
    camX,
    camY,
    hole,
    expanding: ex > 0,
    xc,
    yc,
    scale,
    rot,
    reveal,
    cOpacity: clamp(t / 350),
    xOpacity: clamp((t - T.shrinkStart) / 250),
  };
}

export function SplashScreen({ onDone }: { onDone: () => void }) {
  const [t, setT] = useState(0);
  const uid = useId().replace(/:/g, "");
  const maskId = `crox-c-mask-${uid}`;
  const clipId = `crox-reveal-${uid}`;
  const holeId = `crox-hole-${uid}`;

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
  const xTransform = `translate(${f.xc} ${f.yc}) rotate(${f.rot}) scale(${f.scale}) translate(${-C_CX} ${-CY})`;
  const sceneTransform = `translate(550 300) scale(${f.k}) translate(${-f.camX} ${-f.camY})`;
  const holeTransform = `translate(${f.xc} ${f.yc}) rotate(${f.rot}) scale(${f.scale * f.hole}) translate(${-C_CX} ${-CY})`;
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
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: f.expanding ? "none" : "auto",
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
          {/* the x-shaped window onto the home page (grows during the final dive) */}
          <mask id={holeId} maskUnits="userSpaceOnUse" x="-9000" y="-9000" width="18000" height="18000">
            <rect x="-9000" y="-9000" width="18000" height="18000" fill="#fff" />
            <g transform={sceneTransform}>
              <g transform={holeTransform} fill="#000">
                <polygon points={BAR1} />
                <polygon points={BAR2} />
              </g>
            </g>
          </mask>
          <clipPath id={clipId}>
            <rect x={-3000} y={-3000} width={Math.max(0, revealEdge + 3000)} height={6000} />
          </clipPath>
        </defs>

        {/* backdrop + wordmark, with the x window cut out so the home page shows through */}
        <g mask={`url(#${holeId})`}>
          <rect x={-6000} y={-6000} width={13000} height={13000} fill={BG} />
          <g transform={sceneTransform}>
            {/* C */}
            <g mask={`url(#${maskId})`} opacity={f.cOpacity}>
              <path
                d="M333.1 164.1 A120 120 0 1 0 333.1 347.9"
                fill="none"
                stroke={WHITE}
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
          </g>
        </g>

        {/* the green x, with the same window cut out of it so it becomes a growing rim */}
        <g mask={`url(#${holeId})`}>
          <g transform={sceneTransform}>
            {/* X */}
            <g transform={xTransform} opacity={f.xOpacity} fill={LIME}>
              <polygon points={BAR1} />
              <polygon points={BAR2} />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
