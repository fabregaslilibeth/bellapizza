"use client";

import Link from "next/link";
import { useState } from "react";
import { peso, type Category, type Deal, type Store } from "./types";
import s from "./landing.module.css";

export type View = "menu" | "stores";

function MenuView({ categories, deals, dealCount }: { categories: Category[]; deals: Deal[]; dealCount: number }) {
  return (
    <>
      <h2 className={s.srOnly}>Menu</h2>
      <ul className={s.categories}>
        {categories.map((c) => (
          <li key={c.slug}>
            <Link href={c.href}>
              <span className={s.categoryName}>{c.label}</span>
              <span className={s.categoryMeta}>
                {c.count} to pick from, {peso(c.from)} and up
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <section className={s.deals}>
        <h3>Deals on now</h3>
        <ul>
          {deals.map((d) => (
            <li key={d.id}>
              <Link href="/deals">
                <span>{d.name}</span>
                <span className={s.dealPrice}>
                  {d.was && <s>{peso(d.was)}</s>} {peso(d.price)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Link className={s.allDeals} href="/deals">
          See all {dealCount} deals
        </Link>
      </section>
    </>
  );
}

function StoresView({ stores }: { stores: Store[] }) {
  const [q, setQ] = useState("");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = stores.filter((st) => words.every((w) => st.name.toLowerCase().includes(w)));
  return (
    <>
      <h2 className={s.gapTitle}>Find your store</h2>
      <label className={s.search}>
        <span>City, mall or street</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Baguio" autoComplete="off" />
      </label>
      <p className={s.found} role="status">
        {found.length === 0
          ? `No store matches “${q}”. Try the city name.`
          : `${found.length} ${found.length === 1 ? "store" : "stores"}`}
      </p>
      <ul className={s.stores}>
        {found.map((st, i) => (
          <li key={`${st.name}-${i}`}>
            <strong>{st.name}</strong>
            <span>{st.hours}</span>
            <span>{st.phone}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Gap({
  view,
  open,
  ...rest
}: {
  view: View;
  open: boolean;
  categories: Category[];
  deals: Deal[];
  dealCount: number;
  stores: Store[];
}) {
  return (
    <div id="gap" className={s.gap} inert={!open} data-open={open} tabIndex={-1}>
      <div className={s.gapInner} key={view}>
        {view === "menu" ? <MenuView {...rest} /> : <StoresView stores={rest.stores} />}
      </div>
    </div>
  );
}
