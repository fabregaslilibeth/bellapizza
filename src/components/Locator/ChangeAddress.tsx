"use client";

import { useOrderPreference } from "@/context/OrderPreferenceContext";
import { placeName } from "@/components/OrderPreferenceDisplay";
import Sheet from "@/components/shell/Sheet";
import ui from "@/components/profile/profile.module.css";
import s from "@/components/shell/shell.module.css";

export default function ChangeAddress() {
  const {
    orderPreference,
    address,
    selectedStore,
    isChangeAddressVisible,
    setIsChangeAddressVisible,
    setAddress,
    setSelectedStore,
    setIsLocatorOpen,
    isLoaded,
  } = useOrderPreference();

  const pickup = address ? orderPreference === "pickup" : true;
  const close = () => setIsChangeAddressVisible(false);

  const change = () => {
    close();
    setAddress(null);
    setSelectedStore(null);
    setIsLocatorOpen(true);
  };

  return (
    <Sheet
      open={isLoaded && isChangeAddressVisible && Boolean(address || selectedStore)}
      onClose={close}
      title={pickup ? "Picking up from" : "Delivering to"}
    >
      <div className={s.scroll}>
        <div className={s.place}>
          <strong>{address ? placeName(address) : selectedStore?.name}</strong>
          {!address && selectedStore && <span>{selectedStore.hours}</span>}
        </div>
        <p className={s.note}>Your cart stays as it is if you change this.</p>
      </div>
      <footer className={s.foot}>
        <button type="button" className={ui.quiet} onClick={change}>
          Change location
        </button>
        <button type="button" className={ui.primary} onClick={close}>
          Keep it
        </button>
      </footer>
    </Sheet>
  );
}
