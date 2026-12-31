"use client";

import { sides } from "@/data/sides";
import SmallCard from "@/components/SmallCard";
import MenuPage from "@/components/menu/MenuPage";

interface Side {
  id: number;
  name: string;
  price: number;
  min_price: number;
  image: {
    mobile_detail: string;
  };
}

export default function SidesPage() {
  const items = sides.items.map((deal: Side) => {
    return {
      id: deal.id.toString(),
      name: deal.name,
      price: deal.price || deal.min_price,
      image: deal.image.mobile_detail,
    };
  });

  return (
    <MenuPage title="Sides" layout="small">
      {items.map((item) => (
        <SmallCard key={item.id} item={item} />
      ))}
    </MenuPage>
  );
}
