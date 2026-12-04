/** Helpers that let the on screen keyboard type into ordinary React inputs. */
export type Field = HTMLInputElement | HTMLTextAreaElement;

const TYPED = ["text", "search", "password", "tel", "email", "url", "number"];

export function isField(el: unknown): el is Field {
  if (el instanceof HTMLTextAreaElement) return !el.readOnly && !el.disabled;
  return el instanceof HTMLInputElement && TYPED.includes(el.type) && !el.readOnly && !el.disabled;
}

/** Remembers what kind of keyboard the field wants, then stops the device keyboard from opening. */
export function claim(el: Field) {
  if (el.dataset.kb) return;
  el.dataset.kb = el.getAttribute("inputmode") || (el instanceof HTMLInputElement ? el.type : "text");
  el.setAttribute("inputmode", "none");
}

export const isNumeric = (el: Field) => ["numeric", "decimal", "tel", "number"].includes(el.dataset.kb ?? "");

function write(el: Field, value: string, caret: number) {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  // If the page rewrote or rejected the text, keep the cursor at the end.
  const at = el.value === value ? caret : el.value.length;
  if (el.selectionStart !== null) el.setSelectionRange(at, at);
}

export function insert(el: Field, text: string) {
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? start;
  const next = el.value.slice(0, start) + text + el.value.slice(end);
  if (el.maxLength > 0 && next.length > el.maxLength) return;
  write(el, next, start + text.length);
}

export function erase(el: Field) {
  let start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? start;
  if (start === end) start = Math.max(0, start - 1);
  if (start === end) return;
  write(el, el.value.slice(0, start) + el.value.slice(end), start);
}

export function submit(el: Field) {
  if (el instanceof HTMLTextAreaElement) return insert(el, "\n");
  el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  el.blur();
}
