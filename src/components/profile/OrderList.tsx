"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FiCheck, FiCopy } from "react-icons/fi";
import OrderTrackingModal from "@/components/OrderTrackingModal";
import type { Order } from "@/types";
import { EASE } from "./ui";
import s from "./profile.module.css";

const STEPS = ["pending", "confirmed", "preparing", "ready", "delivered"];
const STATUSES = [...STEPS, "cancelled"];

const SORTS: Record<string, { label: string; by: (a: Order, b: Order) => number }> = {
  newest: { label: "Newest first", by: (a, b) => time(b) - time(a) },
  oldest: { label: "Oldest first", by: (a, b) => time(a) - time(b) },
  highest: { label: "Highest total", by: (a, b) => b.total - a.total },
  lowest: { label: "Lowest total", by: (a, b) => a.total - b.total },
  status: { label: "Status", by: (a, b) => STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status) },
};

const time = (o: Order) => new Date(o.createdAt).getTime();
const label = (status: string) => status.charAt(0).toUpperCase() + status.slice(1);

function when(order: Order) {
  const date = new Date(order.createdAt);
  const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((midnight(new Date()) - midnight(date)) / 86_400_000);
  const clock = date.toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit" });
  if (days === 0) return `Today, ${clock}`;
  if (days === 1) return `Yesterday, ${clock}`;
  return `${date.toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" })}, ${clock}`;
}

export default function OrderList({ orders }: { orders: Order[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  // The order stays set while the dialog closes, so it can fade out.
  const [tracking, setTracking] = useState<Order | null>(null);
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const shown = orders
    .filter((o) => status === "all" || o.status === status)
    .filter((o) => !q || o.id.toLowerCase().includes(q) || o.items.some((i) => i.name.toLowerCase().includes(q)))
    .sort(SORTS[sort].by);

  const copy = async (id: string) => {
    await navigator.clipboard.writeText(id);
    setCopied(id);
    setTimeout(() => setCopied((c) => (c === id ? null : c)), 1600);
  };

  return (
    <>
      <div className={s.filters}>
        <input
          type="search"
          aria-label="Search orders"
          placeholder="Search orders"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All {orders.length} orders</option>
          {STATUSES.map((st) => (
            <option key={st} value={st}>
              {label(st)} ({orders.filter((o) => o.status === st).length})
            </option>
          ))}
        </select>
        <select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)}>
          {Object.entries(SORTS).map(([key, { label: name }]) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {shown.length === 0 && (
        <div className={s.empty}>
          <p>No orders match. Try another search or status.</p>
        </div>
      )}

      <ul className={s.orders}>
        {shown.map((order) => {
          const step = STEPS.indexOf(order.status);
          return (
            <motion.li key={order.id} layout="position" transition={{ duration: 0.3, ease: EASE }}>
              <div className={s.orderTop}>
                <div>
                  <h3>{when(order)}</h3>
                  <p>{order.items.map((i) => `${i.quantity} × ${i.name}`).join(", ")}</p>
                </div>
                <strong>₱{order.total.toLocaleString("en-PH", { maximumFractionDigits: 2 })}</strong>
              </div>
              <div className={s.progress} data-status={order.status}>
                <span>{label(order.status)}</span>
                {step >= 0 && (
                  <div aria-hidden>
                    {STEPS.map((name, i) => (
                      <i key={name} data-on={i <= step} />
                    ))}
                  </div>
                )}
              </div>
              <div className={s.orderActions}>
                <button type="button" className={s.outline} onClick={() => {
                    setTracking(order);
                    setTrackingOpen(true);
                  }}>
                  Track order
                </button>
                <button type="button" className={s.quiet} onClick={() => copy(order.id)}>
                  {copied === order.id ? <FiCheck aria-hidden /> : <FiCopy aria-hidden />}
                  {copied === order.id ? "Copied" : "Copy order number"}
                </button>
              </div>
            </motion.li>
          );
        })}
      </ul>

      {tracking && <OrderTrackingModal order={tracking} isOpen={trackingOpen} onClose={() => setTrackingOpen(false)} />}
    </>
  );
}
