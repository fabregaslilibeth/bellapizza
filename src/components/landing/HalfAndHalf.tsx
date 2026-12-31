"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { animate, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import EmailLoginButton from "@/components/EmailLoginButton";
import ProfileIcon from "@/components/ProfileIcon";
import { useCart } from "@/context/CartContext";
import Gap, { type View } from "./Gap";
import Side, { SPIN, wrap, type SideName } from "./Side";
import Strands from "./Strands";
import { SIZES, peso, type Category, type Deal, type Flavour, type Size, type Store } from "./types";
import s from "./landing.module.css";

const START = { left: 0, right: 1 };

export default function HalfAndHalf({
  flavours,
  categories,
  deals,
  dealCount,
  stores,
}: {
  flavours: Flavour[];
  categories: Category[];
  deals: Deal[];
  dealCount: number;
  stores: Store[];
}) {
  const reduced = useReducedMotion();
  const { addToCart, getCartItemCount, isCartOpen, setIsCartOpen, isLoggedIn, authLoading } = useCart();

  // Each side starts one flavour back and turns into place on load, which shows how the page works.
  const leftTurn = useMotionValue(START.left - 1);
  const rightTurn = useMotionValue(START.right + 1);
  const [left, setLeft] = useState(wrap(START.left - 1, flavours.length));
  const [right, setRight] = useState(wrap(START.right + 1, flavours.length));

  const [size, setSize] = useState<Size>("large");
  const [view, setView] = useState<View>("menu");
  const [isOpen, setIsOpen] = useState(false);
  const [added, setAdded] = useState(0);
  const opener = useRef<HTMLElement | null>(null);

  const open = useMotionValue(0);
  const leftX = useTransform(open, (t) => `calc(var(--pull) * ${-t})`);
  const rightX = useTransform(open, (t) => `calc(var(--pull) * ${t})`);

  const step = useCallback(
    (side: SideName, by: number) => {
      const turn: MotionValue<number> = side === "left" ? leftTurn : rightTurn;
      const target = Math.round(turn.get()) + by;
      if (reduced) turn.set(target);
      else animate(turn, target, SPIN);
    },
    [leftTurn, rightTurn, reduced],
  );

  useEffect(() => {
    if (reduced) {
      leftTurn.set(START.left);
      rightTurn.set(START.right);
      return;
    }
    const a = animate(leftTurn, START.left, { ...SPIN, delay: 0.5 });
    const b = animate(rightTurn, START.right, { ...SPIN, delay: 0.75 });
    return () => {
      a.stop();
      b.stop();
    };
  }, [leftTurn, rightTurn, reduced]);

  useEffect(() => {
    const target = isOpen ? 1 : 0;
    if (reduced) {
      open.set(target);
      return;
    }
    const a = animate(open, target, { duration: isOpen ? 1.05 : 0.7, ease: [0.65, 0, 0.15, 1] });
    return () => a.stop();
  }, [isOpen, open, reduced]);

  const close = useCallback(() => {
    setIsOpen(false);
    opener.current?.focus();
  }, []);

  const toggle = (next: View) => (e: React.MouseEvent<HTMLElement>) => {
    if (isOpen && view === next) return close();
    opener.current = e.currentTarget;
    setView(next);
    setIsOpen(true);
  };

  useEffect(() => {
    if (isOpen) document.getElementById("gap")?.focus({ preventScroll: true });
  }, [isOpen, view]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isCartOpen || (e.target as HTMLElement).closest?.("input, select, textarea")) {
        if (e.key === "Escape" && isOpen) close();
        return;
      }
      if (e.key === "Escape" && isOpen) close();
      if (isOpen) return;
      if (e.key === "ArrowLeft") step("left", 1);
      if (e.key === "ArrowRight") step("right", 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, isCartOpen, close, step]);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(0), 1800);
    return () => clearTimeout(t);
  }, [added]);

  const a = flavours[left];
  const b = flavours[right];
  const whole = a.id === b.id;
  const priceFor = (k: Size) => (a.prices[k] && b.prices[k] ? Math.max(a.prices[k], b.prices[k]) : undefined);
  const price = priceFor(size);
  const title = whole ? a.name : `Half ${a.name}, half ${b.name}`;

  const add = async () => {
    if (!price) return;
    // Pepperoni + cheese is the same pizza as cheese + pepperoni, so sort the ids.
    const [lo, hi] = [a.id, b.id].sort((m, n) => m - n);
    const label = SIZES.find((x) => x.key === size)!;
    setAdded(Date.now());
    await addToCart({
      id: `half-${lo}-${hi}-${size}`,
      name: `${title} (${label.label} ${label.inches}")`,
      description: whole ? a.toppings : `${a.name}: ${a.toppings}. ${b.name}: ${b.toppings}.`,
      price,
      originalPrice: price,
      image: `/halves/cart/${lo}-${hi}.webp`,
      category: "Pizza",
    });
  };

  const count = getCartItemCount();

  return (
    <main className={s.root} data-landing data-open={isOpen} data-size={size}>
      <Gap view={view} open={isOpen} categories={categories} deals={deals} dealCount={dealCount} stores={stores} />

      <div className={s.halves} inert={isOpen}>
        <Side side="left" flavours={flavours} turn={leftTurn} x={leftX} onSettle={setLeft} />
        <Side side="right" flavours={flavours} turn={rightTurn} x={rightX} onSettle={setRight} />
      </div>
      <Strands open={open} />

      <header className={s.nav}>
        <div style={{ color: a.ink }}>
          <button type="button" onClick={toggle("menu")} aria-expanded={isOpen && view === "menu"} aria-controls="gap">
            {isOpen && view === "menu" ? "Close" : "Menu"}
          </button>
          <button type="button" onClick={toggle("stores")} aria-expanded={isOpen && view === "stores"} aria-controls="gap">
            {isOpen && view === "stores" ? "Close" : "Stores"}
          </button>
        </div>
        <Link href="/" className={s.logo} aria-label="Bella Pizza" onClick={() => isOpen && close()}>
          <span style={{ color: a.ink }}>Bella</span>
          <span style={{ color: b.ink }}>Pizza</span>
        </Link>
        <div style={{ color: b.ink }}>
          {!authLoading &&
            (isLoggedIn ? (
              <ProfileIcon size="sm" />
            ) : (
              <EmailLoginButton variant="ghost" size="sm" className={s.login}>
                Log in
              </EmailLoginButton>
            ))}
          <button type="button" onClick={() => setIsCartOpen(true)}>
            Cart <span className={s.count}>{count}</span>
          </button>
        </div>
      </header>

      <div className={s.intro} inert={isOpen}>
        <h1>
          <span style={{ color: a.ink }}>Can’t agree?</span> <span style={{ color: b.ink }}>Have half each.</span>
        </h1>
        <p style={{ color: a.ink }}>Turn either side of the pizza to change its flavour.</p>
        <p style={{ color: b.ink }}>Both halves share one base. You pay for the dearer one.</p>
      </div>

      <div className={s.steppers} inert={isOpen}>
        {(["left", "right"] as const).map((side) => {
          const f = side === "left" ? a : b;
          return (
            <div key={side} data-side={side} role="group" aria-label={`${side} half: ${f.name}`} style={{ color: f.ink }}>
              <button type="button" onClick={() => step(side, -1)} aria-label={`Previous flavour, ${side} half`}>
                <Arrow up />
              </button>
              <button type="button" onClick={() => step(side, 1)} aria-label={`Next flavour, ${side} half`}>
                <Arrow />
              </button>
            </div>
          );
        })}
      </div>

      <section className={s.order} aria-label="Your pizza">
        <p className={s.summary} aria-live="polite">
          {title}
        </p>
        <fieldset className={s.sizes}>
          <legend className={s.srOnly}>Size</legend>
          {SIZES.map((o) => (
            <label key={o.key}>
              <input
                type="radio"
                name="size"
                value={o.key}
                checked={size === o.key}
                disabled={!priceFor(o.key)}
                onChange={() => setSize(o.key)}
              />
              <span>
                {o.label} <small>{o.inches}″</small>
              </span>
            </label>
          ))}
        </fieldset>
        <p className={s.price}>{price ? peso(price) : "–"}</p>
        <button type="button" className={s.add} onClick={add} disabled={!price}>
          {added ? "Added" : "Add to cart"}
        </button>
      </section>
    </main>
  );
}

function Arrow({ up }: { up?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
      <path d={up ? "M12 20V5M5 12l7-7 7 7" : "M12 4v15M5 12l7 7 7-7"} />
    </svg>
  );
}
