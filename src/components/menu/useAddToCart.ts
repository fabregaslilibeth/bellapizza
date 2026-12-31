import { useEffect, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";

type Item = Parameters<ReturnType<typeof useCart>["addToCart"]>[0];

/** Adds an item and reports `added` for a moment, so the button can confirm it. */
export function useAddToCart() {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const add = async (item: Item) => {
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1400);
    try {
      await addToCart(item);
    } catch (error) {
      // The item is already in the cart on screen; only the online copy failed.
      console.warn("Could not save the cart online:", error);
    }
  };

  return { add, added };
}
