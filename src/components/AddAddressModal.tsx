"use client";

import { useState } from "react";
import { Dialog, Field, Switch } from "@/components/profile/ui";
import type { DeliveryAddress } from "@/components/profile/types";
import s from "@/components/profile/profile.module.css";

interface AddAddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Rejects if the address could not be saved. */
  onSave: (address: Omit<DeliveryAddress, "id">) => Promise<void>;
  existingAddresses: DeliveryAddress[];
}

const BLANK = { name: "", address: "", city: "", province: "", zipCode: "", phone: "", isDefault: false };

type Errors = Partial<Record<keyof typeof BLANK | "form", string>>;

function validate(f: typeof BLANK): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = "Give this address a name";
  if (!f.address.trim()) e.address = "Enter the street address";
  if (!f.city.trim()) e.city = "Enter the city";
  if (!f.province.trim()) e.province = "Enter the province";
  if (!/^\d{4}$/.test(f.zipCode)) e.zipCode = "Enter a 4-digit ZIP code";
  if (!/^\+?[\d\s\-()]+$/.test(f.phone.trim())) e.phone = "Enter a valid phone number";
  return e;
}

export default function AddAddressModal({ isOpen, onClose, onSave, existingAddresses }: AddAddressModalProps) {
  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  const close = () => {
    setForm(BLANK);
    setErrors({});
    onClose();
  };

  const bind = (key: Exclude<keyof typeof BLANK, "isDefault">) => ({
    value: form[key],
    error: errors[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm({ ...form, [key]: e.target.value });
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
      await onSave(form);
      close();
    } catch (error) {
      console.error("Error saving address:", error);
      setErrors({ form: "We couldn’t save this address. Check your connection and try again." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} title="Add address" onClose={close}>
      <form onSubmit={submit} noValidate>
        <div className={s.form}>
          <div className={s.full}>
            <Field label="Name" placeholder="Home, office, Mom’s house" {...bind("name")} />
          </div>
          <div className={s.full}>
            <Field label="Street address" autoComplete="street-address" placeholder="123 Main Street" {...bind("address")} />
          </div>
          <Field label="City" autoComplete="address-level2" placeholder="Manila" {...bind("city")} />
          <Field label="Province" autoComplete="address-level1" placeholder="Metro Manila" {...bind("province")} />
          <Field label="ZIP code" autoComplete="postal-code" inputMode="numeric" maxLength={4} placeholder="1000" {...bind("zipCode")} />
          <Field label="Phone number" type="tel" autoComplete="tel" placeholder="+63 912 345 6789" {...bind("phone")} />
        </div>
        <Switch
          label="Make this my default"
          hint={existingAddresses.some((a) => a.isDefault) ? "Replaces your current default address" : undefined}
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
            {saving ? "Adding" : "Add address"}
          </button>
        </footer>
      </form>
    </Dialog>
  );
}
