"use client";

import Image from "next/image";
import { FiCheck } from "react-icons/fi";
import { Dialog } from "@/components/profile/ui";
import type { Order } from "@/types";
import s from "@/components/profile/profile.module.css";

interface OrderTrackingModalProps {
  order: Order;
  isOpen: boolean;
  onClose: () => void;
}

const STEPS: { status: Order["status"]; label: string; now: string }[] = [
  { status: "pending", label: "Received", now: "We have your order and will confirm it shortly." },
  { status: "confirmed", label: "Confirmed", now: "The kitchen will start on it soon." },
  { status: "preparing", label: "Preparing", now: "Your order is being made right now." },
  { status: "ready", label: "Ready", now: "Your order is ready for pickup or delivery." },
  { status: "delivered", label: "Delivered", now: "Enjoy your meal!" },
];

const peso = (n: number) => `₱${n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function OrderTrackingModal({ order, isOpen, onClose }: OrderTrackingModalProps) {
  const current = STEPS.findIndex((step) => step.status === order.status);
  const to = order.deliveryAddress;

  return (
    <Dialog open={isOpen} title={order.status === "cancelled" ? "Order cancelled" : "Track your order"} onClose={onClose}>
      <p className={s.orderMeta}>
        Order {order.id}
        <br />
        Placed {new Date(order.createdAt).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" })}
      </p>

      {current >= 0 && (
        <ol className={s.steps}>
          {STEPS.map((step, i) => (
            <li
              key={step.status}
              data-done={i <= current}
              aria-current={i === current ? "step" : undefined}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <i aria-hidden>{i <= current && <FiCheck />}</i>
              <div>
                <strong>{step.label}</strong>
                {i === current && <p>{step.now}</p>}
                {i === current && i < 3 && order.estimatedTime && <p>Estimated time: {order.estimatedTime}</p>}
              </div>
            </li>
          ))}
        </ol>
      )}

      <ul className={s.items}>
        {order.items.map((item, i) => (
          <li key={`${item.id}-${i}`}>
            <Image src={item.image} alt="" width={56} height={56} />
            <span>
              {item.quantity} × {item.name}
            </span>
            <strong>{peso(item.price * item.quantity)}</strong>
          </li>
        ))}
        <li className={s.total}>
          <span>Total</span>
          <strong>{peso(order.total)}</strong>
        </li>
      </ul>

      {to && (
        <div className={s.deliverTo}>
          <h3>Delivering to {to.name}</h3>
          <p>
            {to.address}, {to.city}, {to.province} {to.zipCode}
          </p>
          <p>{to.phone}</p>
          {to.instructions && <p>Note: {to.instructions}</p>}
        </div>
      )}
    </Dialog>
  );
}
