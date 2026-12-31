"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { FiX } from "react-icons/fi";
import { display, text } from "@/app/fonts";
import { useCart } from "@/context/CartContext";
import EmailLoginButton from "./EmailLoginButton";
import ProfileIcon from "./ProfileIcon";
import { EASE } from "./shell/Sheet";
import { useModal } from "./shell/useModal";
import s from "./shell/shell.module.css";

const CREAM = "#fff6e6";
const INK = "#24100a";

// Each part of the menu has the colour of what it's made of.
const MENU = [
  { name: "Deals", href: "/deals", bg: "#c4281a", ink: CREAM },
  { name: "Pizza", href: "/pizza", bg: "#fbb829", ink: INK },
  { name: "Pasta", href: "/pasta", bg: "#f27f55", ink: INK },
  { name: "Wings", href: "/wings", bg: "#6b2d16", ink: CREAM },
  { name: "Melts", href: "/melts", bg: "#ffd45c", ink: INK },
  { name: "Sides", href: "/sides", bg: "#ee8f2e", ink: INK },
  { name: "Drinks", href: "/drinks", bg: "#4a6b2a", ink: CREAM },
];

function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" className={s.logo} aria-label="Bella Pizza, home" onClick={onClick}>
      <span>Bella</span>
      <span>Pizza</span>
    </Link>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { getCartItemCount, setIsCartOpen, isLoggedIn, authLoading } = useCart();
  const count = getCartItemCount();

  return (
    <MotionConfig reducedMotion="user">
      <header className={`${display.variable} ${text.variable} ${s.bar}`}>
        <Logo />
        <nav className={s.links} aria-label="Menu">
          {MENU.map((m) => {
            const active = pathname === m.href;
            return (
              <Link
                key={m.href}
                href={m.href}
                aria-current={active ? "page" : undefined}
                style={active ? { color: m.ink } : undefined}
              >
                {active && (
                  <motion.i
                    layoutId="nav-active"
                    initial={false}
                    animate={{ backgroundColor: m.bg }}
                    transition={{ duration: 0.4, ease: EASE }}
                    aria-hidden
                  />
                )}
                <span>{m.name}</span>
              </Link>
            );
          })}
        </nav>
        <div className={s.tools}>
          {!authLoading &&
            (isLoggedIn ? <ProfileIcon /> : <EmailLoginButton className={s.login}>Log in</EmailLoginButton>)}
          <button type="button" className={s.cartButton} onClick={() => setIsCartOpen(true)}>
            Cart
            <motion.span key={count} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ duration: 0.3, ease: EASE }}>
              {count > 99 ? "99+" : count}
            </motion.span>
          </button>
          <button
            type="button"
            className={s.menuButton}
            onClick={() => setIsMenuOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={isMenuOpen}
          >
            Menu
          </button>
        </div>
      </header>
      <PhoneMenu open={isMenuOpen} onClose={() => setIsMenuOpen(false)} pathname={pathname} />
    </MotionConfig>
  );
}

/** The whole screen becomes the menu, one band per food. */
function PhoneMenu({ open, onClose, pathname }: { open: boolean; onClose: () => void; pathname: string }) {
  const panel = useModal(open, onClose);
  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panel}
          className={`${display.variable} ${text.variable} ${s.phoneMenu}`}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          tabIndex={-1}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div>
            <Logo onClick={onClose} />
            <button type="button" className={s.close} onClick={onClose} aria-label="Close menu">
              <FiX />
            </button>
          </div>
          {MENU.map((m, i) => (
            <motion.div
              key={m.href}
              className={s.bandRow}
              data-active={pathname === m.href}
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              transition={{ duration: 0.5, ease: EASE, delay: i * 0.035 }}
            >
              <Link
                href={m.href}
                onClick={onClose}
                aria-current={pathname === m.href ? "page" : undefined}
                style={{ background: m.bg, color: m.ink }}
              >
                {m.name}
              </Link>
            </motion.div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
