"use client";

import { useAddToCart } from "@/components/menu/useAddToCart";
import s from "@/components/menu/menu.module.css";

interface SmallCardItem {
  id: string;
  name: string;
  price: number;
  image: string;
}

export default function SmallCard({ item }: { item: SmallCardItem }) {
  const { add, added } = useAddToCart();

  return (
    <article className={s.smallCard}>
      <div className={s.photo}>
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized for the card */}
        <img src={item.image} alt="" loading="lazy" />
      </div>
      <h2>{item.name}</h2>
      <div className={s.buy}>
        <strong className={s.price}>₱{item.price.toLocaleString("en-PH")}</strong>
        <button
          type="button"
          className={s.add}
          data-added={added}
          aria-label={`Add ${item.name} to cart`}
          onClick={() => add({ ...item, description: item.name, originalPrice: item.price })}
        >
          {added ? "Added" : "Add"}
        </button>
      </div>
    </article>
  );
}
