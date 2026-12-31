"use client";

import { useEffect, useState } from "react";
import { useCheckout } from "@/context/CheckoutContext";
import { useCart } from "@/context/CartContext";
import Sheet from "@/components/shell/Sheet";
import type { Order } from "@/types";
import AddressStep from "./AddressStep";
import CheckoutHeader from "./CheckoutHeader";
import ConfirmStep from "./ConfirmStep";
import OrderPlaced from "./OrderPlaced";
import PaymentStep from "./PaymentStep";

const STEPS = [PaymentStep, AddressStep];

export default function CheckoutModal() {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    currentStep,
    setCurrentStep,
    setOrderData,
    calculateSubtotal,
    calculateDeliveryFee,
    calculateTax,
    calculateTotal,
  } = useCheckout();
  const { cart } = useCart();
  const [placed, setPlaced] = useState<Order | null>(null);

  useEffect(() => {
    if (!isCheckoutOpen || !cart) return;
    const subtotal = calculateSubtotal(cart.items);
    const deliveryFee = calculateDeliveryFee();
    setOrderData({
      items: cart.items,
      subtotal,
      deliveryFee,
      tax: calculateTax(subtotal),
      total: calculateTotal(subtotal, deliveryFee),
    });
  }, [isCheckoutOpen, cart, calculateSubtotal, calculateDeliveryFee, calculateTax, calculateTotal, setOrderData]);

  // A finished order must not still be there the next time checkout opens.
  useEffect(() => {
    if (!isCheckoutOpen || !placed) return;
    return () => {
      setPlaced(null);
      setCurrentStep(0);
    };
  }, [isCheckoutOpen, placed, setCurrentStep]);

  const close = () => setIsCheckoutOpen(false);
  const Step = STEPS[currentStep];

  return (
    <Sheet
      open={isCheckoutOpen}
      onClose={close}
      title={placed ? "Order placed" : "Checkout"}
      wide
      header={placed ? <></> : <CheckoutHeader />}
    >
      {placed ? (
        <OrderPlaced order={placed} onClose={close} />
      ) : Step ? (
        <Step key={currentStep} />
      ) : (
        <ConfirmStep key={currentStep} onPlaced={setPlaced} />
      )}
    </Sheet>
  );
}
