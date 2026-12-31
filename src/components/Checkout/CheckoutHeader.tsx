"use client";

import { useCheckout } from "@/context/CheckoutContext";
import s from "@/components/shell/shell.module.css";

const LABELS = ["Payment", "Address", "Confirm"];

export default function CheckoutHeader() {
  const { currentStep, setCurrentStep } = useCheckout();

  return (
    <>
      <h2 className={s.title}>Checkout</h2>
      <ol className={s.steps}>
        {LABELS.map((label, i) => (
          <li key={label}>
            <button
              type="button"
              data-state={i < currentStep ? "done" : i === currentStep ? "now" : "next"}
              aria-current={i === currentStep ? "step" : undefined}
              disabled={i >= currentStep}
              onClick={() => setCurrentStep(i)}
            >
              {label}
            </button>
          </li>
        ))}
      </ol>
    </>
  );
}
