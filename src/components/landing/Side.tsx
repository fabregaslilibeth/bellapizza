"use client";

import { memo, useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import FitName from "./FitName";
import type { Flavour } from "./types";
import s from "./landing.module.css";

export type SideName = "left" | "right";

export const wrap = (n: number, len: number) => ((n % len) + len) % len;

export const SPIN = { type: "spring", stiffness: 70, damping: 15, mass: 1 } as const;

/**
 * One flavour: its colour, half pizza and name on a single plane that turns around the pizza's centre.
 * `turn` counts half-turns, so plane n is upright when turn === n and hidden behind the seam at n ± 1.
 */
const Plane = memo(function Plane({
  flavour,
  n,
  turn,
  side,
  current,
}: {
  flavour: Flavour;
  n: number;
  turn: MotionValue<number>;
  side: SideName;
  current: boolean;
}) {
  const rotate = useTransform(turn, (t) => (n - t) * 180);
  // At rest only the current plane is drawn, so its neighbours never show as a hairline on the seam.
  const visibility = useTransform(turn, (t) => (Math.abs(n - t) < 0.998 ? "visible" : "hidden"));
  return (
    <motion.div className={s.plane} style={{ rotate, visibility, color: flavour.ink }} aria-hidden={!current}>
      <div className={s.colour} style={{ background: flavour.bg }} />
      <div className={s.pizza}>
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized cutout, needs no optimiser */}
        <img src={`/halves/${flavour.id}.webp`} alt="" width={640} height={1280} draggable={false} />
      </div>
      <div className={s.label}>
        <p className={s.toppings}>{flavour.toppings}</p>
        <p className={s.name} data-side={side}>
          <span className={s.srOnly}>{flavour.name}</span>
          <span className={s.nameWide} aria-hidden>
            <FitName text={flavour.short} />
          </span>
          <span className={s.nameStacked} aria-hidden>
            {flavour.short.split(" ").map((w) => (
              <FitName key={w} text={w} />
            ))}
          </span>
        </p>
      </div>
    </motion.div>
  );
});

export default function Side({
  side,
  flavours,
  turn,
  x,
  onSettle,
}: {
  side: SideName;
  flavours: Flavour[];
  turn: MotionValue<number>;
  x: MotionValue<string>;
  onSettle: (index: number) => void;
}) {
  const reduced = useReducedMotion();
  const el = useRef<HTMLDivElement>(null);
  const [base, setBase] = useState(() => Math.round(turn.get()));
  const drag = useRef<{ angle: number; moved: number; v: number; t: number } | null>(null);
  const wheelTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useMotionValueEvent(turn, "change", (t) => {
    const next = Math.round(t);
    if (next !== base) {
      setBase(next);
      onSettle(wrap(next, flavours.length));
    }
  });

  useEffect(() => () => clearTimeout(wheelTimer.current), []);

  const spinTo = (target: number) => {
    if (reduced) turn.set(target);
    else animate(turn, target, SPIN);
  };

  // Angle of the pointer around the pizza's centre, which sits on the seam.
  const angleAt = (e: React.PointerEvent) => {
    const r = el.current!.getBoundingClientRect();
    const cy = parseFloat(getComputedStyle(el.current!.querySelector(`.${s.plane}`)!).transformOrigin.split(" ")[1]);
    const cx = side === "left" ? r.right : r.left;
    return (Math.atan2(e.clientY - (r.top + cy), e.clientX - cx) * 180) / Math.PI;
  };

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    turn.stop();
    drag.current = { angle: angleAt(e), moved: 0, v: 0, t: performance.now() };
  };

  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const a = angleAt(e);
    const delta = ((a - d.angle + 540) % 360) - 180;
    const now = performance.now();
    const step = -delta / 180;
    d.v = 0.6 * d.v + 0.4 * (step / Math.max(1, now - d.t));
    d.t = now;
    d.angle = a;
    d.moved += Math.abs(delta);
    turn.set(turn.get() + step);
  };

  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const now = turn.get();
    if (d.moved < 2) return spinTo(Math.round(now) + 1); // a tap brings the next flavour
    const fresh = performance.now() - d.t < 80 ? d.v : 0;
    const throwTo = now + Math.max(-1, Math.min(1, fresh * 260));
    // A quarter of a turn is enough to commit to the next flavour.
    const from = Math.round(now);
    const lean = throwTo - from;
    spinTo(Math.abs(lean) > 0.25 ? from + Math.sign(lean) : from);
  };

  const onWheel = (e: React.WheelEvent) => {
    if (reduced) return;
    turn.stop();
    turn.set(turn.get() + Math.max(-0.2, Math.min(0.2, e.deltaY / 700)));
    clearTimeout(wheelTimer.current);
    wheelTimer.current = setTimeout(() => spinTo(Math.round(turn.get())), 130);
  };

  return (
    <motion.div
      ref={el}
      className={s.side}
      data-side={side}
      style={{ x }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onWheel={onWheel}
    >
      {[base - 1, base, base + 1].map((n) => (
        <Plane
          key={n}
          n={n}
          flavour={flavours[wrap(n, flavours.length)]}
          turn={turn}
          side={side}
          current={n === base}
        />
      ))}
    </motion.div>
  );
}
