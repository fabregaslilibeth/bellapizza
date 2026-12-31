"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import s from "./landing.module.css";

// y is measured from the pizza's centre in radii; snap is how far apart the halves are when the strand breaks.
const STRANDS = [
  { y: -0.68, w: 9, snap: 0.36, sag: 0.05 },
  { y: -0.42, w: 20, snap: 0.62, sag: 0.09 },
  { y: -0.2, w: 11, snap: 0.44, sag: 0.13 },
  { y: 0.06, w: 26, snap: 0.76, sag: 0.12 },
  { y: 0.3, w: 12, snap: 0.5, sag: 0.16 },
  { y: 0.52, w: 18, snap: 0.68, sag: 0.1 },
  { y: 0.76, w: 8, snap: 0.32, sag: 0.08 },
];

function Strand({ open, y, w, snap, sag }: { open: MotionValue<number> } & (typeof STRANDS)[number]) {
  // Drawn in a 200-wide box centred on the seam: ±100 is where the two halves finish.
  const d = useTransform(open, (t) => {
    const e = 100 * t + 0.6;
    const k = Math.min(1, t / snap);
    const root = w * 0.16; // thick where it leaves the pizza
    const thin = root * (1 - k) * 0.45 + 0.1; // and thinner the further it is pulled
    const low = y * 50 + sag * 150 * t;
    const c = y * 50;
    return (
      `M${-e} ${c - root} C${-e * 0.86} ${low - thin} ${-e * 0.5} ${low - thin} 0 ${low - thin}` +
      ` S${e * 0.86} ${low - thin} ${e} ${c - root} L${e} ${c + root}` +
      ` C${e * 0.86} ${low + thin} ${e * 0.5} ${low + thin} 0 ${low + thin}` +
      ` S${-e * 0.86} ${low + thin} ${-e} ${c + root}Z`
    );
  });
  const opacity = useTransform(open, [0, 0.015, snap, Math.min(1, snap + 0.07)], [0, 1, 1, 0]);
  return <motion.path d={d} style={{ opacity }} />;
}

/** Melted cheese that stretches between the halves as they pull apart. */
export default function Strands({ open }: { open: MotionValue<number> }) {
  return (
    <svg className={s.strands} viewBox="-100 -50 200 100" preserveAspectRatio="none" aria-hidden>
      {STRANDS.map((p) => (
        <Strand key={p.y} open={open} {...p} />
      ))}
    </svg>
  );
}
