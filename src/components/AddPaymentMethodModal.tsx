"use client";

import { useState } from "react";
import { Dialog, Field, Switch } from "@/components/profile/ui";
import type { PaymentMethod } from "@/components/profile/types";
import s from "@/components/profile/profile.module.css";

interface AddPaymentMethodModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Rejects if the payment method could not be saved. */
  onSave: (paymentMethod: Omit<PaymentMethod, "id">) => Promise<void>;
  existingPaymentMethods: PaymentMethod[];
}

export const BLANK = {
  type: "card" as PaymentMethod["type"],
  cardNumber: "",
  cardHolder: "",
  expiryDate: "",
  cvv: "",
  email: "",
  isDefault: false,
};

export type TextKey = Exclude<keyof typeof BLANK, "type" | "isDefault">;
export type Errors = Partial<Record<TextKey | "form", string>>;

export const digits = (v: string) => v.replace(/\D/g, "");

export const FORMAT: Partial<Record<TextKey, (v: string) => string>> = {
  cardNumber: (v) => digits(v).slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 "),
  expiryDate: (v) => digits(v).slice(0, 4).replace(/^(\d{2})(\d)/, "$1/$2"),
  cvv: (v) => digits(v).slice(0, 4),
};

export function validate(f: typeof BLANK): Errors {
  const e: Errors = {};
  if (f.type === "paypal") {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Enter a valid email address";
    return e;
  }
  if (!/^\d{16}$/.test(digits(f.cardNumber))) e.cardNumber = "Enter the 16-digit card number";
  if (!f.cardHolder.trim()) e.cardHolder = "Enter the name on the card";
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(f.expiryDate)) e.expiryDate = "Use the MM/YY format";
  if (!/^\d{3,4}$/.test(f.cvv)) e.cvv = "Enter the 3 or 4 digits";
  return e;
}

function brandOf(number: string) {
  if (/^4/.test(number)) return "Visa";
  if (/^5[1-5]/.test(number)) return "Mastercard";
  if (/^3[47]/.test(number)) return "American Express";
  if (/^6/.test(number)) return "Discover";
  return "Card";
}

export default function AddPaymentMethodModal({
  isOpen,
  onClose,
  onSave,
  existingPaymentMethods,
}: AddPaymentMethodModalProps) {
  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  const close = () => {
    setForm(BLANK);
    setErrors({});
    onClose();
  };

  const bind = (key: TextKey) => ({
    value: form[key],
    error: errors[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = FORMAT[key]?.(e.target.value) ?? e.target.value;
      setForm({ ...form, [key]: value });
      if (errors[key]) setErrors({ ...errors, [key]: undefined });
    },
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      // Only the brand and last four digits are ever stored.
      const number = digits(form.cardNumber);
      await onSave(
        form.type === "card"
          ? { type: "card", last4: number.slice(-4), brand: brandOf(number), isDefault: form.isDefault }
          : { type: "paypal", email: form.email, isDefault: form.isDefault },
      );
      close();
    } catch (error) {
      console.error("Error saving payment method:", error);
      setErrors({ form: "We couldn’t save this payment method. Check your connection and try again." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} title="Add payment method" onClose={close}>
      <form onSubmit={submit} noValidate>
        <fieldset className={s.choice}>
          <legend className={s.srOnly}>Type</legend>
          {(["card", "paypal"] as const).map((type) => (
            <label key={type}>
              <input
                type="radio"
                name="payment-type"
                checked={form.type === type}
                onChange={() => {
                  setForm({ ...form, type });
                  setErrors({});
                }}
              />
              <span>{type === "card" ? "Credit or debit card" : "PayPal"}</span>
            </label>
          ))}
        </fieldset>
        {form.type === "card" ? (
          <div className={s.form}>
            <div className={s.full}>
              <Field
                label="Card number"
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="1234 5678 9012 3456"
                hint="We only keep the last four digits."
                {...bind("cardNumber")}
              />
            </div>
            <div className={s.full}>
              <Field label="Name on card" autoComplete="cc-name" {...bind("cardHolder")} />
            </div>
            <Field label="Expiry date" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" {...bind("expiryDate")} />
            <Field label="Security code" inputMode="numeric" autoComplete="cc-csc" placeholder="123" {...bind("cvv")} />
          </div>
        ) : (
          <Field label="PayPal email" type="email" autoComplete="email" placeholder="you@example.com" {...bind("email")} />
        )}
        <Switch
          label="Make this my default"
          hint={existingPaymentMethods.some((m) => m.isDefault) ? "Replaces your current default" : undefined}
          checked={form.isDefault}
          onChange={(v) => setForm({ ...form, isDefault: v })}
        />
        {errors.form && (
          <p className={s.warning} role="alert">
            {errors.form}
          </p>
        )}
        <footer>
          <button type="button" className={s.quiet} onClick={close}>
            Cancel
          </button>
          <button type="submit" className={s.primary} disabled={saving}>
            {saving ? "Adding" : "Add payment method"}
          </button>
        </footer>
      </form>
    </Dialog>
  );
}
