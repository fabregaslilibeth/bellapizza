"use client";

import type { ReactNode } from "react";
import { MotionConfig, motion } from "framer-motion";
import { display, text } from "@/app/fonts";
import s from "./menu.module.css";

type MenuPageProps = {
  title: string;
  /** Wide cards sit two across, small ones up to four. */
  layout: "wide" | "small";
  filters?: string[];
  active?: string;
  onFilter?: (name: string) => void;
  children: ReactNode;
};

/** Shared frame for every menu page: heading, filters and the grid of cards. */
export default function MenuPage({ title, layout, filters = [], active = "All", onFilter, children }: MenuPageProps) {
  return (
    <MotionConfig reducedMotion="user">
      <main className={`${display.variable} ${text.variable} ${s.page}`}>
        <div className={s.wrap}>
          <header className={s.head}>
            <h1>{title}</h1>
            {filters.length > 0 && (
              <div className={s.filters} role="group" aria-label={`Filter ${title.toLowerCase()}`}>
                {["All", ...filters].map((name) => (
                  <button key={name} type="button" aria-pressed={name === active} onClick={() => onFilter?.(name)}>
                    {name === active && (
                      <motion.i layoutId="menu-filter" transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }} aria-hidden />
                    )}
                    <span>{name}</span>
                  </button>
                ))}
              </div>
            )}
          </header>
          {/* The key replays the entrance when the filter changes */}
          <div key={active} className={`${s.grid} ${s[layout]}`}>
            {children}
          </div>
        </div>
      </main>
    </MotionConfig>
  );
}
