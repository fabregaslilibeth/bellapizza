"use client";

import { FiCheck } from "react-icons/fi";
import { useOrderPreference } from "@/context/OrderPreferenceContext";
import Sheet from "@/components/shell/Sheet";
import AddressSearch from "./AddressSearch";
import StoreFinder from "./StoreFinder";
import s from "@/components/shell/shell.module.css";

const WAYS = [
  { key: "delivery", label: "Delivery", half: "/halves/21098.webp" },
  { key: "pickup", label: "Pickup", half: "/halves/16445.webp" },
] as const;

export default function Locator() {
  const { orderPreference, setOrderPreference, address, selectedStore, isLocatorOpen, setIsLocatorOpen, isLoaded } =
    useOrderPreference();

  return (
    <Sheet
      open={isLoaded && isLocatorOpen && !address && !selectedStore}
      onClose={() => setIsLocatorOpen(false)}
      title="Set your location"
      header={
        <div className={s.halves} role="group" aria-label="How would you like your order?">
          {WAYS.map((w) => (
            <button
              key={w.key}
              type="button"
              aria-pressed={orderPreference === w.key}
              onClick={() => setOrderPreference(w.key)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={w.half} alt="" />
              <span>
                {orderPreference === w.key && <FiCheck aria-hidden />}
                {w.label}
              </span>
            </button>
          ))}
        </div>
      }
    >
      <div className={s.scroll}>
        <AddressSearch />
        {orderPreference === "pickup" && <StoreFinder />}
      </div>
    </Sheet>
  );
}
