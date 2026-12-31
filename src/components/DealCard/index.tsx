"use client";

import { useAddToCart } from "@/components/menu/useAddToCart";
import s from "@/components/menu/menu.module.css";

interface ProcessedDeal {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  image: string;
  category?: string;
}

/** Banner on top, details below. Used for deals and wings. */
export default function DealCard({ deal }: { deal: ProcessedDeal }) {
  const { add, added } = useAddToCart();
  const discounted = deal.originalPrice > deal.price;

  return (
    <article className={s.deal}>
      <div className={s.banner}>
        {/* eslint-disable-next-line @next/next/no-img-element -- remote banners are already the right size */}
        <img src={deal.image} alt="" width={674} height={240} loading="lazy" />
      </div>
      <div className={s.dealBody}>
        <h2>{deal.name}</h2>
        {deal.description && <p>{deal.description}</p>}
        <div className={s.buy}>
          <strong className={s.price}>
            ₱{deal.price.toLocaleString("en-PH")}
            {discounted && <del>₱{deal.originalPrice.toLocaleString("en-PH")}</del>}
          </strong>
          {deal.category && <span className={s.tag}>{deal.category}</span>}
          <button type="button" className={s.add} data-added={added} onClick={() => add(deal)}>
            {added ? "Added" : "Add to cart"}
          </button>
        </div>
      </div>
    </article>
  );
}
