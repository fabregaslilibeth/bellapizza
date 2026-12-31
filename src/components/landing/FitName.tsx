"use client";

import { useLayoutEffect, useRef } from "react";
import s from "./landing.module.css";

const MIN = 50;
const MAX = 150;

/** One line of display type that stretches along the font's width axis until it fills its container. */
export default function FitName({ text }: { text: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const word = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const b = box.current;
    const w = word.current;
    if (!b || !w) return;

    const fit = () => {
      const room = b.clientWidth;
      if (!room) return;
      const at = (width: number) => {
        w.style.fontVariationSettings = `"wdth" ${width}, "wght" ${Math.round(width < 85 ? 900 - (85 - width) * 10 : 900)}`;
        return w.offsetWidth;
      };
      w.style.fontSize = "";
      const narrowest = at(MIN);
      if (narrowest > room) {
        // Still too long at its narrowest: give up some height instead.
        w.style.fontSize = `${(room / narrowest) * parseFloat(getComputedStyle(w).fontSize) * 0.99}px`;
        return;
      }
      let lo = MIN;
      let hi = MAX;
      for (let i = 0; i < 7; i++) {
        const mid = (lo + hi) / 2;
        if (at(mid) > room) hi = mid;
        else lo = mid;
      }
      at(lo);
    };

    fit();
    let live = true;
    document.fonts.ready.then(() => live && fit());
    const ro = new ResizeObserver(fit);
    ro.observe(b);
    return () => {
      live = false;
      ro.disconnect();
    };
  }, [text]);

  return (
    <span ref={box} className={s.fit}>
      <span ref={word} className={s.fitWord}>
        {text}
      </span>
    </span>
  );
}
