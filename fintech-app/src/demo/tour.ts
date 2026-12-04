import type { Cursor } from "./cursor";

/** Plays through the whole app like a person would. Edit the script at the bottom to change it. */
export async function runTour(cursor: Cursor, signal: AbortSignal) {
  const check = () => {
    if (signal.aborted) throw new Error("stopped");
  };
  const wait = async (ms: number) => {
    await new Promise((r) => setTimeout(r, ms));
    check();
  };
  const frame = () => new Promise<number>((r) => requestAnimationFrame(r));
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  const tween = async (ms: number, step: (k: number) => void) => {
    const t0 = performance.now();
    let k = 0;
    while (k < 1) {
      await frame();
      check();
      k = Math.min(1, (performance.now() - t0) / ms);
      step(ease(k));
    }
  };

  /** The newest matching element that is actually on screen. */
  const seen = (selector: string, text?: string) =>
    [...document.querySelectorAll<HTMLElement>(selector)]
      .filter((el) => {
        if (text && !el.textContent?.includes(text)) return false;
        const r = el.getBoundingClientRect();
        const x = r.left + r.width / 2;
        return r.width > 0 && r.height > 0 && x >= 0 && x <= window.innerWidth;
      })
      .pop();

  const find = async (selector: string, text?: string, timeout = 12000) => {
    const end = performance.now() + timeout;
    for (;;) {
      const el = seen(selector, text);
      if (el) return el;
      if (performance.now() > end) throw new Error(`Could not find ${selector} ${text ?? ""}`);
      await wait(100);
    }
  };

  /** Glides the cursor along a gentle curve. */
  const glide = async (x: number, y: number, ms?: number) => {
    const from = { ...cursor.pos };
    const dist = Math.hypot(x - from.x, y - from.y);
    const bend = Math.min(40, dist * 0.12);
    const cx = (from.x + x) / 2 - ((y - from.y) / (dist || 1)) * bend;
    const cy = (from.y + y) / 2 + ((x - from.x) / (dist || 1)) * bend;
    await tween(ms ?? Math.min(950, 320 + dist * 1.1), (k) => {
      cursor.pos.x = (1 - k) ** 2 * from.x + 2 * (1 - k) * k * cx + k * k * x;
      cursor.pos.y = (1 - k) ** 2 * from.y + 2 * (1 - k) * k * cy + k * k * y;
    });
  };

  const centre = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, r };
  };

  const fire = (target: Element, type: string, buttons = 0) => {
    const init = { bubbles: true, cancelable: true, composed: true, clientX: cursor.pos.x, clientY: cursor.pos.y, button: 0, buttons };
    target.dispatchEvent(
      type.startsWith("pointer") ? new PointerEvent(type, { ...init, pointerId: 1, pointerType: "mouse", isPrimary: true }) : new MouseEvent(type, init),
    );
  };

  const press = async (el: HTMLElement, hold = 110) => {
    const hit = document.elementFromPoint(cursor.pos.x, cursor.pos.y);
    const target = hit && el.contains(hit) ? hit : el;
    cursor.press(true);
    cursor.ripple();
    fire(target, "pointerdown", 1);
    fire(target, "mousedown", 1);
    const field = el.matches("input") ? el : el.closest("label")?.querySelector("input");
    field?.focus({ preventScroll: true });
    await wait(hold);
    cursor.press(false);
    fire(target, "pointerup");
    fire(target, "mouseup");
    fire(target, "click");
  };

  const click = async (selector: string, text?: string, after = 700) => {
    let el = await find(selector, text);
    await wait(250); // let a sliding page settle
    el = await find(selector, text);
    // On shorter screens, bring the target into view first (clear of the tab bar).
    const box = el.getBoundingClientRect();
    if (scrollParent(el, "y") && !el.closest("[data-nav], [data-keyboard]") && (box.top < 60 || box.bottom > window.innerHeight - 80)) {
      el.scrollIntoView({ block: "center", behavior: "smooth" });
      await wait(800);
    }
    const { x, y } = centre(el);
    await glide(x, y);
    await wait(140);
    await press(el);
    await wait(after);
  };

  const scrollParent = (el: Element, axis: "x" | "y") => {
    let n: Element | null = el.parentElement;
    while (n) {
      const s = getComputedStyle(n);
      const flow = axis === "y" ? s.overflowY : s.overflowX;
      const more = axis === "y" ? n.scrollHeight > n.clientHeight + 4 : n.scrollWidth > n.clientWidth + 4;
      if (more && /(auto|scroll)/.test(flow)) return n as HTMLElement;
      n = n.parentElement;
    }
    return null;
  };

  /** Scrolls like a drag: the hand grabs the page and pulls it. */
  const swipe = async (inside: string, by: number, axis: "x" | "y" = "y", ms = 1400) => {
    const box = scrollParent(await find(inside), axis);
    if (!box) return;
    const r = box.getBoundingClientRect();
    const mark = centre(await find(inside));
    const travel = Math.sign(by) * Math.min(Math.abs(by), (axis === "y" ? r.height : r.width) * 0.45);
    const sx = axis === "y" ? r.left + r.width * 0.55 : r.left + r.width * (by > 0 ? 0.8 : 0.25);
    const sy = axis === "y" ? r.top + r.height * (by > 0 ? 0.72 : 0.32) : mark.y;
    await glide(sx, sy);
    cursor.force("grab");
    await wait(180);
    cursor.force("grabbing");
    cursor.press(true);
    const start = axis === "y" ? box.scrollTop : box.scrollLeft;
    await tween(ms, (k) => {
      if (axis === "y") {
        box.scrollTop = start + by * k;
        cursor.pos.y = sy - travel * k;
      } else {
        box.scrollLeft = start + by * k;
        cursor.pos.x = sx - travel * k;
      }
    });
    cursor.press(false);
    cursor.force(null);
    await wait(450);
  };

  /** Types on the on screen keyboard, one key at a time. */
  const type = async (field: string, text: string) => {
    await click(field, undefined, 600);
    for (const ch of text) {
      const label = ch === " " ? "space" : ch.toLowerCase();
      const keys = () => [...document.querySelectorAll<HTMLElement>("[data-keyboard] button")].filter((k) => k.ariaLabel?.toLowerCase() === label);
      await find("[data-keyboard]");
      const key = keys().pop();
      if (!key) throw new Error(`No key for ${ch}`);
      const { x, y } = centre(key);
      await glide(x, y, 230 + Math.random() * 120);
      await press(key, 90);
      await wait(90 + Math.random() * 110);
    }
    await wait(400);
  };

  const drag = async (selector: string) => {
    const thumb = await find(selector);
    const a = centre(thumb);
    await glide(a.x, a.y);
    await wait(350);
    const end = centre(thumb.parentElement!).r.right - a.r.width / 2;
    cursor.press(true);
    fire(thumb, "pointerdown", 1);
    await wait(150);
    // slow at first, then a quick finish, so the X inside visibly speeds up
    for (const [to, ms] of [
      [a.x + (end - a.x) * 0.35, 900],
      [end + 12, 650],
    ]) {
      const from = cursor.pos.x;
      await tween(ms, (k) => {
        cursor.pos.x = from + (to - from) * k;
        fire(thumb, "pointermove", 1);
      });
      await wait(120);
    }
    cursor.press(false);
    fire(thumb, "pointerup");
    await wait(600);
  };

  /** Runs a finger along the price chart. */
  const scrub = async () => {
    const chart = await find("[data-chart]");
    const { r, y } = centre(chart);
    await glide(r.left + 30, y);
    for (const [to, ms] of [
      [r.right - 40, 1700],
      [r.left + r.width * 0.45, 900],
    ]) {
      const from = cursor.pos.x;
      await tween(ms, (k) => {
        cursor.pos.x = from + (to - from) * k;
        fire(chart, "pointermove");
      });
    }
    await wait(400);
    chart.dispatchEvent(new PointerEvent("pointerout", { bubbles: true, pointerType: "mouse", relatedTarget: document.body }));
  };

  const enterPin = async () => {
    await find('input[aria-label="PIN"]');
    await wait(900);
    await type('label:has(input[aria-label="PIN"])', "1234");
  };

  const key = (name: string, after = 700) => click(`[data-keyboard] button[aria-label="${name}"]`, undefined, after);

  // ───────────────────────── the script ─────────────────────────
  while (document.querySelector('[aria-label="Crox"]')) await wait(150); // opening animation
  await wait(1600);

  // Home: look around
  await swipe("[data-sheet]", 360);
  await swipe("[data-sheet]", 520);
  await swipe("[data-sheet]", -1400, "y", 1500);
  await wait(500);

  // Notifications
  await click('button[aria-label="Notifications"]', undefined, 1900);
  await click('header button[aria-label="Close notifications"]', undefined, 900);

  // All transactions + search
  await swipe("[data-sheet]", 430);
  await click("[data-show-all]", undefined, 900);
  await type('input[placeholder="Search transactions"]', "apple");
  await key("Search", 1100);
  await click('[data-all-transactions] button[aria-label="Close"]', undefined, 900);

  // Cards tab
  await click('[data-nav-item="cards"]', undefined, 1200);
  await click('button[aria-label="Show card number"]', undefined, 1000);
  await click('button[aria-label="Freeze card"]', undefined, 1000);
  await click('button[aria-label="Freeze card"]', undefined, 700);
  await click('button[aria-label="Card settings"]', undefined, 900);
  await click('[role="switch"]:not([aria-label])', undefined, 800);
  await click("button", "Done", 800);

  // Transfer tab: search a coin and open it
  await click('[data-nav-item="transfer"]', undefined, 1300);
  await type("[data-search]", "bit");
  await key("Search", 600);
  await click('[data-coin="BTC"]', undefined, 1300);
  await scrub();
  await click('[data-range="1M"]', undefined, 900);
  await swipe("[data-holdings]", 420);
  await swipe("[data-holdings]", -600, "y", 1100);
  await click("[data-back]", undefined, 1100);

  // Send money
  await click('[data-nav-item="home"]', undefined, 1200);
  await click('[data-action="send"]', undefined, 1200);
  await click("button", "@designwithpavlo", 1300);
  await click("[data-recipient]", undefined, 900);
  await click("[data-recipient-menu] button", "Sarah", 800);
  await type('input[aria-label="Amount"]', "250");
  await key("Done", 800);
  await drag("[data-confirm-thumb]");
  await click("[data-confirm]", "Send $250", 900);
  await enterPin();
  await find("[data-success]", undefined, 15000);
  await wait(2400);
  await click("[data-done]", undefined, 1400);

  // Swap
  await click('[data-action="swap"]', undefined, 1200);
  await type("[data-swap-amount]", "100");
  await key("Done", 800);
  await click("[data-confirm]", "Review swap", 1200);
  await click("[data-confirm]", "Confirm swap", 900);
  await enterPin();
  await find("[data-success]", undefined, 15000);
  await wait(2200);
  await click("[data-done]", undefined, 1400);

  // Finish on the new notifications
  await click('button[aria-label="Notifications"]', undefined, 2600);
  await click('header button[aria-label="Close notifications"]', undefined, 900);
  await glide(window.innerWidth * 0.8, window.innerHeight * 0.75, 900);
}
