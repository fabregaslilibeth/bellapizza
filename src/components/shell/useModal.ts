import { useEffect, useRef } from "react";

// Open modals, oldest first. Only the newest one reacts to the keyboard.
const stack: symbol[] = [];

const FOCUSABLE = "a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled)";

/** Escape to close, Tab kept inside, page scroll locked, focus handed back afterwards. */
export function useModal(open: boolean, onClose: () => void, focusField = false) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const me = Symbol();
    const opener = document.activeElement as HTMLElement | null;
    stack.push(me);
    if (stack.length === 1) {
      // Fill the space the scrollbar leaves, so the page behind doesn't jump sideways.
      document.body.style.paddingRight = `${window.innerWidth - document.documentElement.clientWidth}px`;
      document.body.style.overflow = "hidden";
    }
    const field = focusField ? panel.current?.querySelector<HTMLElement>("input:not([type=radio])") : null;
    (field ?? panel.current)?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== me) return;
      if (e.key === "Escape") close.current();
      if (e.key !== "Tab" || !panel.current) return;
      const items = panel.current.querySelectorAll<HTMLElement>(FOCUSABLE);
      const first = items[0];
      const last = items[items.length - 1];
      const at = document.activeElement;
      if (e.shiftKey && (at === first || at === panel.current)) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && at === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      const wasOnTop = stack[stack.length - 1] === me;
      stack.splice(stack.indexOf(me), 1);
      if (!stack.length) {
        document.body.style.overflow = "";
        document.body.style.paddingRight = "";
      }
      if (wasOnTop) opener?.focus({ preventScroll: true });
    };
  }, [open, focusField]);

  return panel;
}
