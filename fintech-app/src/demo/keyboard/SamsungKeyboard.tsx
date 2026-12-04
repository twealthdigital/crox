import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowBigUp, ChevronDown, CornerDownLeft, Delete, Search } from "lucide-react";
import { claim, erase, insert, isField, isNumeric, submit, type Field } from "./typing";
import "./keyboard.css";

type Page = "abc" | "sym";
type Shift = "off" | "once" | "lock";

const DIGITS = [..."1234567890"];
const LETTERS = [[..."qwertyuiop"], [..."asdfghjkl"], [..."zxcvbnm"]];
const SYMBOLS = [[..."+×÷=/_<>[]"], [..."!@#$%^&*()"], [..."-'\":;?\\"]];

/** One key. It acts on press, like a phone keyboard, and never takes focus from the field. */
function Key({
  children,
  onPress,
  label,
  grow = 1,
  fn,
  on,
  repeat,
  pop,
  className = "",
}: {
  children: ReactNode;
  onPress: () => void;
  label: string;
  grow?: number;
  fn?: boolean;
  on?: boolean;
  repeat?: boolean;
  pop?: boolean;
  className?: string;
}) {
  const [down, setDown] = useState(false);
  const timer = useRef(0);
  const press = useRef(onPress);
  press.current = onPress;
  const release = () => {
    window.clearTimeout(timer.current);
    setDown(false);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={label}
      className={`kb-key ${fn ? "is-fn" : ""} ${on ? "is-on" : ""} ${down ? "is-down" : ""} ${className}`}
      style={{ flexGrow: grow }}
      onPointerDown={(e) => {
        e.preventDefault();
        setDown(true);
        press.current();
        if (!repeat) return;
        const again = (wait: number) => {
          timer.current = window.setTimeout(() => {
            press.current();
            again(60);
          }, wait);
        };
        again(400);
      }}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="kb-cap">{children}</span>
      {pop && down && <span className="kb-pop">{children}</span>}
    </button>
  );
}

/**
 * Samsung style keyboard for the whole app. It opens by itself when any text field is tapped and
 * closes on Done, on the down arrow, or on a tap anywhere else.
 */
export function SamsungKeyboard() {
  const [field, setField] = useState<Field | null>(null);
  const [page, setPage] = useState<Page>("abc");
  const [shift, setShift] = useState<Shift>("off");
  const lastShift = useRef(0);
  const board = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scan = () => document.querySelectorAll("input, textarea").forEach((el) => isField(el) && claim(el));
    scan();
    const watch = new MutationObserver(scan);
    watch.observe(document.body, { childList: true, subtree: true });

    let held = false; // a finger or mouse button is still down
    let timer = 0;
    let startedInside = false; // the current tap began on a field, its label or the keyboard
    // Close only once the tap has finished, so the layout never jumps underneath it.
    const settle = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!held && !isField(document.activeElement)) setField(null);
      }, 80);
    };
    const open = (el: Field) => {
      claim(el);
      setField(el);
      setPage("abc");
      const plain = el.dataset.kb === "text" && !el.placeholder.startsWith("@");
      setShift(plain && !el.value && !/search/i.test(el.placeholder) ? "once" : "off");
    };
    const onFocus = (e: FocusEvent) => isField(e.target) && open(e.target);
    const onDown = (e: PointerEvent) => {
      held = true;
      startedInside = isField(e.target) || !!(e.target as Element).closest("label, [data-keyboard]");
      if (isField(e.target)) claim(e.target);
    };
    const onUp = () => {
      held = false;
      settle();
    };
    const onClick = (e: MouseEvent) => {
      const el = document.activeElement;
      const t = e.target as Element;
      // Judge by where the tap began: the page moves up as the keyboard opens.
      if (!startedInside && isField(el) && t !== el && !t.closest("label, [data-keyboard]")) el.blur();
    };

    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", settle);
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("pointerup", onUp, true);
    document.addEventListener("pointercancel", onUp, true);
    document.addEventListener("click", onClick, true);
    // A page that is removed while typing never sends focusout.
    const gone = window.setInterval(() => !held && !isField(document.activeElement) && setField(null), 300);
    if (isField(document.activeElement)) open(document.activeElement);
    return () => {
      watch.disconnect();
      window.clearTimeout(timer);
      window.clearInterval(gone);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", settle);
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("pointerup", onUp, true);
      document.removeEventListener("pointercancel", onUp, true);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  const numeric = field ? isNumeric(field) : false;

  useLayoutEffect(() => {
    const root = document.documentElement;
    const height = field ? (board.current?.offsetHeight ?? 0) : 0;
    root.style.setProperty("--kb", `${height}px`);
    root.classList.toggle("kb-open", !!field);
    if (!field) return;
    const id = window.setTimeout(() => field.scrollIntoView({ block: "nearest" }), 60);
    return () => window.clearTimeout(id);
  }, [field, numeric]);

  const el = () => (isField(document.activeElement) ? document.activeElement : null);
  const type = (c: string) => {
    const f = el();
    if (f) insert(f, c);
    if (shift === "once") setShift("off");
  };
  const del = () => {
    const f = el();
    if (f) erase(f);
  };
  const done = () => {
    const f = el();
    if (f) submit(f);
  };
  const hide = () => el()?.blur();
  const tapShift = () => {
    const now = Date.now();
    const twice = now - lastShift.current < 300;
    lastShift.current = now;
    setShift(twice ? "lock" : shift === "off" ? "once" : "off");
  };

  const search = !!field && (field.dataset.kb === "search" || /search/i.test(field.placeholder));
  const rows = page === "abc" ? LETTERS : SYMBOLS;
  const show = (c: string) => (page === "abc" && shift !== "off" ? c.toUpperCase() : c);
  const char = (c: string) => (
    <Key key={c} label={show(c)} pop onPress={() => type(show(c))}>
      {show(c)}
    </Key>
  );
  const backspace = (grow: number, className?: string) => (
    <Key label="Backspace" fn repeat grow={grow} className={className} onPress={del}>
      <Delete size={22} />
    </Key>
  );
  const num = (c: string) => (
    <Key key={c} label={c} onPress={() => type(c)}>
      {c}
    </Key>
  );
  const decimal = field?.dataset.kb === "decimal";

  return (
    <AnimatePresence>
      {field && (
        <motion.div
          ref={board}
          key="kb"
          className="kb"
          data-keyboard
          data-layout={numeric ? "number" : page}
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%", pointerEvents: "none" }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          onPointerDown={(e) => e.preventDefault()}
          onMouseDown={(e) => e.preventDefault()}
        >
          {numeric ? (
            <div className="kb-pad">
              {["1", "2", "3"].map(num)}
              {backspace(1, "kb-tall")}
              {["4", "5", "6", "7", "8", "9"].map(num)}
              <Key label="Done" fn className="kb-tall" onPress={done}>
                Done
              </Key>
              {decimal ? num(".") : <span />}
              {num("0")}
              {decimal ? num("00") : <span />}
            </div>
          ) : (
            <>
              <div className="kb-row is-digits">{DIGITS.map(char)}</div>
              <div className="kb-row">{rows[0].map(char)}</div>
              <div className="kb-row" style={{ paddingInline: page === "abc" ? "5%" : 0 }}>
                {rows[1].map(char)}
              </div>
              <div className="kb-row">
                {page === "abc" ? (
                  <Key label="Shift" fn grow={1.5} on={shift !== "off"} onPress={tapShift}>
                    <ArrowBigUp size={22} fill={shift === "off" ? "none" : "currentColor"} />
                  </Key>
                ) : (
                  <span style={{ flex: "1.5 1 0" }} />
                )}
                {rows[2].map(char)}
                {backspace(1.5)}
              </div>
              <div className="kb-row">
                <Key label={page === "abc" ? "Symbols" : "Letters"} fn grow={1.5} onPress={() => setPage(page === "abc" ? "sym" : "abc")}>
                  {page === "abc" ? "!#1" : "ABC"}
                </Key>
                <Key label="," fn onPress={() => type(",")}>
                  ,
                </Key>
                <Key label="Space" grow={4.5} onPress={() => type(" ")}>
                  <span style={{ fontSize: 13, color: "#b9b9c0" }}>English (US)</span>
                </Key>
                <Key label="." fn onPress={() => type(".")}>
                  .
                </Key>
                <Key label={search ? "Search" : "Done"} fn grow={1.5} onPress={done}>
                  {search ? <Search size={20} /> : <CornerDownLeft size={20} />}
                </Key>
              </div>
            </>
          )}
          <div className="kb-bar">
            <button type="button" tabIndex={-1} aria-label="Hide keyboard" onClick={hide}>
              <ChevronDown size={22} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
