"use client";

import { wings } from "@/data/wings";
import DealCard from "@/components/DealCard";
import MenuPage from "@/components/menu/MenuPage";

interface RawChicken {
  id: number;
  name: string;
  marketing_description: string;
  price: number;
  min_price: number;
  image: {
    mobile_detail: string;
  };
}

export default function WingsPage() {
  const filteredItems = wings.items.map((chicken: RawChicken) => {
    return {
      id: chicken.id.toString(),
      name: chicken.name,
      description: chicken.marketing_description,
      price: chicken.price || chicken.min_price,
      originalPrice: chicken.price || chicken.min_price,
      image: chicken.image.mobile_detail,
    };
  });

  return (
    <MenuPage title="Wings" layout="wide">
      {filteredItems.map((item) => (
        <DealCard key={item.id} deal={item} />
      ))}
    </MenuPage>
  );
}
