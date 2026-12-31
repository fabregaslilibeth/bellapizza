"use client";

import { useId, useState, type CSSProperties } from "react";
import { useAddToCart } from "@/components/menu/useAddToCart";
import s from "@/components/menu/menu.module.css";

interface Variation {
  id: string;
  short_name: string;
  price: number;
}

interface Item {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  image: string;
  category: string;
  variations: Variation[];
  /** Whole-pizza cutout. When set it hangs off the card's edge instead of the square photo. */
  cutout?: string;
  color?: { bg: string; ink: string };
}

/** The menu data names sizes like `Large (12" Good for 4-6)` or `PT LASG L`. */
function sizeOf(raw: string) {
  const name = /personal/i.test(raw)
    ? "Personal"
    : /regular|\bR$/i.test(raw)
      ? "Regular"
      : /large|\bL$/i.test(raw)
        ? "Large"
        : raw;
  const inches = raw.match(/(\d+)\s*["”]/)?.[1];
  const serves = raw.match(/good for ([\d-]+)/i)?.[1];
  return { name, inches, serves };
}

export default function ItemCard({ item }: { item: Item }) {
  const [picked, setPicked] = useState<Variation | undefined>(item.variations[0]);
  const { add, added } = useAddToCart();
  const group = useId();
  const price = picked?.price || item.price || item.originalPrice;
  const size = picked && sizeOf(picked.short_name);

  return (
    <article
      className={`${s.item} ${item.cutout ? s.hasCutout : ""}`}
      style={item.color && ({ "--card": item.color.bg, "--on-card": item.color.ink } as CSSProperties)}
    >
      <div className={s.photo}>
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized for the card */}
        <img src={item.cutout ?? item.image} alt="" loading="lazy" />
      </div>
      <div className={s.itemBody}>
        <h2>{item.name}</h2>
        <p>{item.description}</p>
        {item.variations.length > 0 && (
          <fieldset className={s.sizes}>
            <legend>{size?.serves ? `Serves ${size.serves}` : "Size"}</legend>
            {item.variations.map((v) => {
              const { name, inches } = sizeOf(v.short_name);
              return (
                <label key={v.id}>
                  <input type="radio" name={group} checked={v.id === picked?.id} onChange={() => setPicked(v)} />
                  <span>
                    {name}
                    {inches && <small> {inches}″</small>}
                  </span>
                </label>
              );
            })}
          </fieldset>
        )}
        <div className={s.buy}>
          <strong className={s.price}>₱{price.toLocaleString("en-PH")}</strong>
          <button
            type="button"
            className={s.add}
            data-added={added}
            onClick={() =>
              add({
                // Each size is its own line in the cart, with its own price.
                id: picked ? `${item.id}-${picked.id}` : item.id,
                name: size ? `${item.name} (${size.name})` : item.name,
                description: item.description,
                price,
                originalPrice: price,
                image: item.cutout ?? item.image,
                category: item.category,
              })
            }
          >
            {added ? "Added" : "Add to cart"}
          </button>
        </div>
      </div>
    </article>
  );
}
