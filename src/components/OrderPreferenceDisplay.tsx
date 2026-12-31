"use client";

import { usePathname } from "next/navigation";
import { MdDeliveryDining, MdStorefront } from "react-icons/md";
import { text } from "@/app/fonts";
import { useOrderPreference } from "@/context/OrderPreferenceContext";
import { titleCase } from "@/lib/format";
import type { Address } from "@/types";
import s from "./shell/shell.module.css";

export const placeName = (a: Address) =>
  a.municipality ? titleCase([a.municipality, a.province].filter(Boolean).join(", ")) : (a.address ?? "");

/** Stays in the corner of every shop page: how you're ordering on one half, where on the other. */
export default function OrderPreferenceDisplay() {
  const { setIsLocatorOpen, orderPreference, address, selectedStore, setIsChangeAddressVisible, isLoaded } =
    useOrderPreference();
  // The profile page has its own save bar along the bottom.
  const raised = usePathname().startsWith("/profile");

  // Wait for the saved choice, so the wrong one never flashes.
  if (!isLoaded) return null;

  const place = address ? placeName(address) : selectedStore?.name;
  const pickup = address ? orderPreference === "pickup" : Boolean(selectedStore) || orderPreference === "pickup";

  return (
    <button
      type="button"
      className={`${text.variable} ${s.spot}`}
      data-raised={raised}
      data-pickup={pickup}
      onClick={() => (place ? setIsChangeAddressVisible(true) : setIsLocatorOpen(true))}
    >
      <span className={s.spotMode}>
        {pickup ? <MdStorefront aria-hidden /> : <MdDeliveryDining aria-hidden />}
        {pickup ? "Pickup" : "Delivery"}
      </span>
      <span className={s.spotPlace}>
        <strong>{place ?? "Set your location"}</strong>
        {place && <span>Change</span>}
      </span>
    </button>
  );
}
