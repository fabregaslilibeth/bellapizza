"use client";

import { useState } from "react";
import Image from "next/image";
import ui from "@/components/profile/profile.module.css";
import s from "@/components/shell/shell.module.css";
import { useCart } from "@/context/CartContext";
import { useCheckout } from "@/context/CheckoutContext";
import { peso } from "@/components/landing/types";
import { pesoExact } from "@/lib/format";
import type { Order } from "@/types";
import { PAYMENTS, paymentNote } from "./payments";

export default function ConfirmStep({ onPlaced }: { onPlaced: (order: Order) => void }) {
  const {
    selectedPaymentMethod: payment,
    selectedDeliveryAddress: address,
    orderData,
    setCurrentStep,
    goToPreviousStep,
    placeOrder,
    isGuestCheckout,
    guestInfo,
  } = useCheckout();
  const { clearCart, setIsCartOpen } = useCart();
  const [isPlacing, setIsPlacing] = useState(false);
  const [error, setError] = useState("");

  const place = async () => {
    setIsPlacing(true);
    setError("");
    try {
      onPlaced(await placeOrder());
      setIsCartOpen(false);
      clearCart();
    } catch (err) {
      console.warn("Could not place the order:", err);
      setError("We couldn’t place your order. Nothing was charged. Check your connection and try again.");
      setIsPlacing(false);
    }
  };

  return (
    <>
      <div className={s.scroll}>
        <section className={s.group}>
          <h3>Your order</h3>
          <ul className={s.lines}>
            {orderData?.items?.map((item) => (
              <li key={item.id}>
                <Image src={item.image} alt="" width={52} height={52} />
                <span>
                  {item.quantity} × {item.name}
                </span>
                <strong>{peso(item.price * item.quantity)}</strong>
              </li>
            ))}
          </ul>
          <div className={s.sums}>
            <div>
              <span>Subtotal</span>
              <span>{pesoExact(orderData?.subtotal)}</span>
            </div>
            <div>
              <span>VAT (12%)</span>
              <span>{pesoExact(orderData?.tax)}</span>
            </div>
            <div>
              <span>Delivery</span>
              <span>{pesoExact(orderData?.deliveryFee)}</span>
            </div>
            <div>
              <span>Total</span>
              <span>{pesoExact(orderData?.total)}</span>
            </div>
          </div>
        </section>
        {address && (
          <section className={s.group}>
            <header>
              <h3>Delivering to</h3>
              <button type="button" className={s.link} onClick={() => setCurrentStep(1)}>
                Change
              </button>
            </header>
            <p>
              {address.name}: {[address.address, address.city, address.province, address.zipCode].filter(Boolean).join(", ")}
            </p>
            <p className={s.lead}>{address.phone}</p>
            {address.instructions && <p className={s.lead}>Note: {address.instructions}</p>}
          </section>
        )}
        {payment && (
          <section className={s.group}>
            <header>
              <h3>Paying with</h3>
              <button type="button" className={s.link} onClick={() => setCurrentStep(0)}>
                Change
              </button>
            </header>
            <p>{PAYMENTS[payment.type].label}</p>
            <p className={s.lead}>{paymentNote(payment)}</p>
          </section>
        )}
        {isGuestCheckout && (
          <section className={s.group}>
            <header>
              <h3>Contact</h3>
              <button type="button" className={s.link} onClick={() => setCurrentStep(0)}>
                Change
              </button>
            </header>
            <p>
              {guestInfo.firstName} {guestInfo.lastName}
            </p>
            <p className={s.lead}>
              {guestInfo.email}, {guestInfo.phone}
            </p>
          </section>
        )}
        {error && (
          <p className={s.warn} role="alert">
            {error}
          </p>
        )}
      </div>
      <footer className={s.foot}>
        <button type="button" className={ui.quiet} onClick={goToPreviousStep} disabled={isPlacing}>
          Back
        </button>
        <button type="button" className={ui.danger} onClick={place} disabled={isPlacing}>
          {isPlacing ? "Placing your order" : "Place order"}
        </button>
      </footer>
    </>
  );
}
