"use client";

import { useState } from "react";
import { MdStorefront } from "react-icons/md";
import { useOrderPreference } from "@/context/OrderPreferenceContext";
import Sheet from "@/components/shell/Sheet";
import ui from "@/components/profile/profile.module.css";
import s from "@/components/shell/shell.module.css";

export default function NearestStores() {
  const { nearestStores, setSelectedStore, isNearestStoresVisible, setIsNearestStoresVisible, isLoaded } =
    useOrderPreference();
  const [picked, setPicked] = useState("");

  // The closest one is chosen until you pick another.
  const mine = nearestStores.find((store) => store.name === picked) ?? nearestStores[0];
  const close = () => setIsNearestStoresVisible(false);

  return (
    <Sheet
      open={isLoaded && isNearestStoresVisible && nearestStores.length > 0}
      onClose={close}
      title="Stores near you"
      side="left"
    >
      <div className={s.scroll}>
        <div className={s.options} role="radiogroup" aria-label="Stores near you">
          {nearestStores.map((store) => (
            <label key={store.name}>
              <input
                type="radio"
                name="store"
                checked={mine?.name === store.name}
                onChange={() => setPicked(store.name)}
              />
              <div>
                <MdStorefront aria-hidden />
                <div>
                  <strong>{store.name}</strong>
                  <small>{store.hours}</small>
                  <small>{store.phone}</small>
                  <small>{store.services.join(", ")}</small>
                </div>
                <b>{store.distance.toFixed(1)} km</b>
              </div>
            </label>
          ))}
        </div>
      </div>
      <footer className={s.foot}>
        <button
          type="button"
          className={`${ui.primary} ${s.big}`}
          onClick={() => {
            setSelectedStore(mine);
            close();
          }}
        >
          Pick up from here
        </button>
      </footer>
    </Sheet>
  );
}
