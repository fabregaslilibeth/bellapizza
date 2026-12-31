"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { FiPlus } from "react-icons/fi";
import { MdLocationOn } from "react-icons/md";
import { Field } from "@/components/profile/ui";
import ui from "@/components/profile/profile.module.css";
import s from "@/components/shell/shell.module.css";
import { useCheckout } from "@/context/CheckoutContext";

const BLANK = { name: "", address: "", city: "", province: "", zipCode: "", phone: "", instructions: "" };
type Key = keyof typeof BLANK;

const REQUIRED: Partial<Record<Key, string>> = {
  name: "Give this address a name",
  address: "Enter the street address",
  city: "Enter the city",
  phone: "Enter a phone number",
};

export default function AddressStep() {
  const {
    deliveryAddresses,
    selectedDeliveryAddress,
    setSelectedDeliveryAddress,
    proceedToNextStep,
    goToPreviousStep,
    canProceedToNextStep,
    addDeliveryAddress,
    guestInfo,
  } = useCheckout();

  const blank = { ...BLANK, phone: guestInfo.phone };
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const none = deliveryAddresses.length === 0;

  const bind = (key: Key) => ({
    value: form[key],
    error: errors[key],
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      setForm({ ...form, [key]: e.target.value });
      setErrors({ ...errors, [key]: undefined });
    },
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const missing = (Object.keys(REQUIRED) as Key[]).filter((k) => !form[k].trim());
    setErrors(Object.fromEntries(missing.map((k) => [k, REQUIRED[k]])));
    if (missing.length) return;
    const address = { id: `address-${Date.now()}`, ...form };
    addDeliveryAddress(address);
    setSelectedDeliveryAddress(address);
    setForm(blank);
    setAdding(false);
  };

  const ready = canProceedToNextStep();

  return (
    <>
      <div className={s.scroll}>
        <section className={s.group}>
          <h3>Where should we bring it?</h3>
          <div className={s.options} role="radiogroup" aria-label="Delivery address">
            {deliveryAddresses.map((a) => (
              <label key={a.id}>
                <input
                  type="radio"
                  name="address"
                  checked={selectedDeliveryAddress?.id === a.id}
                  onChange={() => setSelectedDeliveryAddress(a)}
                />
                <div>
                  <MdLocationOn aria-hidden />
                  <div>
                    <strong>{a.name}</strong>
                    <small>{[a.address, a.city, a.province, a.zipCode].filter(Boolean).join(", ")}</small>
                    <small>{a.phone}</small>
                    {a.instructions && <small>Note: {a.instructions}</small>}
                  </div>
                </div>
              </label>
            ))}
          </div>
          {adding || none ? (
            <form className={s.addBox} onSubmit={submit} noValidate>
              <div className={ui.form}>
                <div className={ui.full}>
                  <Field label="Name this address" placeholder="Home, office" {...bind("name")} />
                </div>
                <div className={ui.full}>
                  <Field label="Street address" autoComplete="street-address" {...bind("address")} />
                </div>
                <Field label="City" autoComplete="address-level2" {...bind("city")} />
                <Field label="Province" autoComplete="address-level1" {...bind("province")} />
                <Field label="ZIP code" inputMode="numeric" autoComplete="postal-code" {...bind("zipCode")} />
                <Field label="Phone" type="tel" autoComplete="tel" {...bind("phone")} />
                <div className={ui.full}>
                  <Field label="Note for the rider (optional)" placeholder="Gate code, landmark" {...bind("instructions")} />
                </div>
              </div>
              <footer>
                {!none && (
                  <button type="button" className={ui.quiet} onClick={() => setAdding(false)}>
                    Cancel
                  </button>
                )}
                <button type="submit" className={ui.primary}>
                  Save address
                </button>
              </footer>
            </form>
          ) : (
            <button type="button" className={`${ui.outline} ${s.addToggle}`} onClick={() => setAdding(true)}>
              <FiPlus aria-hidden /> Add an address
            </button>
          )}
        </section>
      </div>
      <footer className={s.foot}>
        {!ready && <p>{none ? "Save an address to continue." : "Choose an address to continue."}</p>}
        <button type="button" className={ui.quiet} onClick={goToPreviousStep}>
          Back
        </button>
        <button type="button" className={ui.primary} onClick={proceedToNextStep} disabled={!ready}>
          Next: confirm
        </button>
      </footer>
    </>
  );
}
