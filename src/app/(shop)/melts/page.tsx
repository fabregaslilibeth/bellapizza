"use client";

import SmallCard from "@/components/SmallCard";
import MenuPage from "@/components/menu/MenuPage";
import { melts } from "@/data/melts";

interface RawMelts {
  id: number;
  name: string;
  price: number;
  image: {
    mobile_detail: string;
  };
}

export default function MeltsPage() {
  const filteredItems = melts.items.map((deal: RawMelts) => {
    return {
      id: deal.id.toString(),
      name: deal.name,
      price: deal.price,
      image: deal.image.mobile_detail,
    };
  });

  return (
    <MenuPage title="Melts" layout="small">
      {filteredItems.map((item) => (
        <SmallCard key={item.id} item={item} />
      ))}
    </MenuPage>
  );
}
