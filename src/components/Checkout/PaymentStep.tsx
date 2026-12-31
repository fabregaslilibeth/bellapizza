"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { FiPlus } from "react-icons/fi";
import { BLANK, FORMAT, digits, validate, type Errors, type TextKey } from "@/components/AddPaymentMethodModal";
import { Field } from "@/components/profile/ui";
import ui from "@/components/profile/profile.module.css";
import s from "@/components/shell/shell.module.css";
import { useCheckout } from "@/context/CheckoutContext";
import type { PaymentMethod } from "@/types";
import { PAYMENTS, paymentNote } from "./payments";

const QUICK: PaymentMethod[] = (["cash", "gcash", "paymaya"] as const).map((type) => ({ id: type, type, default: true }));

export default function PaymentStep() {
  const {
    paymentMethods,
    setSelectedPaymentMethod,
    setPaymentMethods,
    proceedToNextStep,
    canProceedToNextStep,
    isGuestCheckout,
    guestInfo,
    setGuestInfo,
  } = useCheckout();
  const [adding, setAdding] = useState(false);

  const select = (method: PaymentMethod) => {
    const chosen = { ...method, default: true };
    const others = paymentMethods.filter((m) => m.id !== method.id).map((m) => ({ ...m, default: false }));
    setPaymentMethods([...others, chosen]);
    setSelectedPaymentMethod(chosen);
  };

  const bind = (key: keyof typeof guestInfo) => ({
    value: guestInfo[key],
    onChange: (e: ChangeEvent<HTMLInputElement>) => setGuestInfo({ [key]: e.target.value }),
  });

  const selected = paymentMethods.find((m) => m.default);
  const cards = paymentMethods.filter((m) => m.type === "card").sort((a, b) => a.id.localeCompare(b.id));
  const ready = canProceedToNextStep();

  return (
    <>
      <div className={s.scroll}>
        {isGuestCheckout && (
          <section className={s.group}>
            <h3>Who’s it for?</h3>
            <div className={ui.form}>
              <Field label="First name" autoComplete="given-name" {...bind("firstName")} />
              <Field label="Last name" autoComplete="family-name" {...bind("lastName")} />
              <Field label="Email" type="email" autoComplete="email" {...bind("email")} />
              <Field label="Phone" type="tel" autoComplete="tel" {...bind("phone")} />
            </div>
          </section>
        )}
        <section className={s.group}>
          <h3>How would you like to pay?</h3>
          <div className={s.options} role="radiogroup" aria-label="Payment method">
            {[...QUICK, ...cards].map((m) => {
              const { label, Icon } = PAYMENTS[m.type];
              return (
                <label key={m.id}>
                  <input type="radio" name="payment" checked={selected?.id === m.id} onChange={() => select(m)} />
                  <div>
                    <Icon aria-hidden />
                    <div>
                      <strong>{label}</strong>
                      <small>{paymentNote(m)}</small>
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
          {adding ? (
            <CardForm
              onCancel={() => setAdding(false)}
              onAdd={(card) => {
                select(card);
                setAdding(false);
              }}
            />
          ) : (
            <button type="button" className={`${ui.outline} ${s.addToggle}`} onClick={() => setAdding(true)}>
              <FiPlus aria-hidden /> Add a card
            </button>
          )}
        </section>
      </div>
      <footer className={s.foot}>
        {!ready && <p>Fill in your details and choose how to pay.</p>}
        <button type="button" className={ui.primary} onClick={proceedToNextStep} disabled={!ready}>
          Next: address
        </button>
      </footer>
    </>
  );
}

function CardForm({ onAdd, onCancel }: { onAdd: (card: PaymentMethod) => void; onCancel: () => void }) {
  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState<Errors>({});

  const bind = (key: TextKey) => ({
    value: form[key],
    error: errors[key],
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      setForm({ ...form, [key]: FORMAT[key]?.(e.target.value) ?? e.target.value });
      setErrors({ ...errors, [key]: undefined });
    },
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    // The full number and security code are never kept, only the last four digits.
    onAdd({
      id: `card-${Date.now()}`,
      type: "card",
      cardNumber: digits(form.cardNumber).slice(-4),
      cardHolder: form.cardHolder.trim(),
      default: true,
    });
  };

  return (
    <form className={s.addBox} onSubmit={submit} noValidate>
      <div className={ui.form}>
        <div className={ui.full}>
          <Field
            label="Card number"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="1234 5678 9012 3456"
            hint="We only keep the last four digits."
            {...bind("cardNumber")}
          />
        </div>
        <div className={ui.full}>
          <Field label="Name on card" autoComplete="cc-name" {...bind("cardHolder")} />
        </div>
        <Field label="Expiry date" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" {...bind("expiryDate")} />
        <Field label="Security code" inputMode="numeric" autoComplete="cc-csc" placeholder="123" {...bind("cvv")} />
      </div>
      <footer>
        <button type="button" className={ui.quiet} onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className={ui.primary}>
          Add card
        </button>
      </footer>
    </form>
  );
}
