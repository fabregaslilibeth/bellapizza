"use client";

import EmailLoginButton from "@/components/EmailLoginButton";
import ui from "@/components/profile/profile.module.css";
import s from "@/components/shell/shell.module.css";
import { useCart } from "@/context/CartContext";
import { pesoExact } from "@/lib/format";
import type { Order } from "@/types";

export default function OrderPlaced({ order, onClose }: { order: Order; onClose: () => void }) {
  const { isLoggedIn } = useCart();

  return (
    <>
      <div className={s.placedHead} role="status">
        <h2>Your order is in</h2>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/menu/16445.webp" alt="" />
      </div>
      <div className={`${s.scroll} ${s.placed}`}>
        <dl className={s.facts}>
          <div>
            <dt>Arrives in</dt>
            <dd>{order.estimatedTime}</dd>
          </div>
          <div>
            <dt>Total</dt>
            <dd>{pesoExact(order.total)}</dd>
          </div>
          <div>
            <dt>Order number</dt>
            <dd>{order.id}</dd>
          </div>
        </dl>
        {!isLoggedIn && (
          <>
            <p className={s.lead}>Create an account to follow your orders and save your addresses.</p>
            <EmailLoginButton signUp className={ui.outline}>
              Create an account
            </EmailLoginButton>
          </>
        )}
      </div>
      <footer className={s.foot}>
        <button type="button" className={ui.primary} onClick={onClose}>
          Done
        </button>
      </footer>
    </>
  );
}
