"use client";

import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { FiX } from "react-icons/fi";
import { display, text } from "@/app/fonts";
import { useModal } from "./useModal";
import s from "./shell.module.css";

export const EASE = [0.2, 0.8, 0.2, 1] as const;

const FROM = {
  center: { y: 32, opacity: 0 },
  left: { x: "-100%" },
  right: { x: "100%" },
};

type SheetProps = {
  open: boolean;
  onClose: () => void;
  /** Heading, and the name screen readers announce. */
  title: string;
  /** Replaces the plain heading. */
  header?: ReactNode;
  side?: keyof typeof FROM;
  wide?: boolean;
  /** Put the cursor in the first text field when it opens. */
  focusField?: boolean;
  children: ReactNode;
};

/** Every pop-up and side panel in the shop. */
export default function Sheet({ open, onClose, title, header, side = "center", wide, focusField, children }: SheetProps) {
  const panel = useModal(open, onClose, focusField);
  if (typeof document === "undefined") return null;

  return createPortal(
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.div
            className={`${display.variable} ${text.variable} ${s.layer}`}
            data-side={side}
            initial={{ backgroundColor: "rgba(36,16,10,0)" }}
            animate={{ backgroundColor: "rgba(36,16,10,0.55)" }}
            exit={{ backgroundColor: "rgba(36,16,10,0)" }}
            transition={{ duration: 0.25 }}
            onMouseDown={(e) => e.target === e.currentTarget && onClose()}
          >
            <motion.div
              ref={panel}
              className={s.panel}
              data-wide={wide}
              role="dialog"
              aria-modal="true"
              aria-label={title}
              tabIndex={-1}
              initial={FROM[side]}
              animate={{ x: 0, y: 0, opacity: 1 }}
              exit={FROM[side]}
              transition={{ duration: 0.4, ease: EASE }}
            >
              {header ?? <h2 className={s.title}>{title}</h2>}
              {children}
              <button type="button" className={s.close} onClick={onClose} aria-label="Close">
                <FiX />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>,
    document.body,
  );
}
