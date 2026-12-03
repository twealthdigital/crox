import { AnimatePresence, motion } from "framer-motion";

export const CROX_LIME = "#22B573";
export const CROX_BG = "#0A0A0F";
const LIME = CROX_LIME;
const BG = CROX_BG;
export const CROX_C = "M333.1 164.1 A120 120 0 1 0 333.1 347.9";
export const CROX_BAR1 =
  "340.1,92.7 401.7,189.5 291.4,248.9 248.9,291.4 171.9,419.3 110.3,322.5 220.6,263.1 263.1,220.6";
export const CROX_BAR2 =
  "340.1,419.3 401.7,322.5 291.4,263.1 248.9,220.6 171.9,92.7 110.3,189.5 220.6,248.9 263.1,291.4";

/**
 * The Crox logo with the X sitting in the middle of the C. The two take turns:
 * the C swells while the X eases down, then the X swells while the C eases down.
 */
export function CroxLoader({
  size = 112,
  color = LIME,
  cColor = "#ffffff",
  cut = BG,
}: {
  size?: number;
  /** The X colour. */
  color?: string;
  /** The C colour. */
  cColor?: string;
  /** The colour behind it, used for the thin gap where the X crosses the C. */
  cut?: string;
}) {
  return (
    <svg
      viewBox="0 0 512 512"
      width={size}
      height={size}
      role="img"
      aria-label="Loading"
      style={{ overflow: "visible" }}
    >
      <g transform="translate(256 256)">
        <g className="crox-c">
          <g transform="translate(-256 -256)">
            <path
              d={CROX_C}
              fill="none"
              stroke={cColor}
              strokeWidth={56}
              strokeLinecap="butt"
            />
          </g>
        </g>
      </g>
      <g transform="translate(256 256)">
        <g className="crox-x">
          <g
            transform="translate(-256 -256)"
            fill={color}
            stroke={cut}
            strokeWidth={18}
            strokeLinejoin="round"
            style={{ paintOrder: "stroke fill" }}
          >
            <polygon points={CROX_BAR1} />
            <polygon points={CROX_BAR2} />
          </g>
        </g>
      </g>
    </svg>
  );
}

/** Full-screen loader shown between pages when the next one is slow to arrive. */
export function PageLoader({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="page-loader"
          data-page-loader
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[90] grid place-items-center"
          style={{ background: BG }}
        >
          <CroxLoader />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
