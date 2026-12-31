"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getGuestOrders, getUserOrders } from "@/lib/orders";
import { getCurrentUser } from "@/lib/auth";
import type { Order } from "@/types";
import OrderList from "@/components/profile/OrderList";
import s from "@/components/profile/profile.module.css";

/** Loads the signed-in user's orders, or a guest's by email. */
export default function OrderTracking({ email }: { email?: string }) {
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    let live = true;
    const user = getCurrentUser();
    const load = user ? getUserOrders(user.uid) : email ? getGuestOrders(email) : Promise.resolve([]);
    load
      .then((found) => live && setOrders(found))
      .catch((error) => {
        console.warn("Could not load orders:", error);
        if (live) setOrders([]);
      });
    return () => {
      live = false;
    };
  }, [email]);

  if (!orders) {
    return (
      <div className={s.skeleton} role="status" aria-label="Loading your orders">
        <i />
        <i />
        <i />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className={s.empty}>
        <p>Your orders will show up here.</p>
        <Link href="/" className={s.primary}>
          Build a pizza
        </Link>
      </div>
    );
  }

  return <OrderList orders={orders} />;
}
