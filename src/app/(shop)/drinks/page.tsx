"use client";

import SmallCard from "@/components/SmallCard";
import MenuPage from "@/components/menu/MenuPage";
import { drinks } from "@/data/drinks";

interface Drink {
  id: number;
  name: string;
  price: number;
  image: {
    mobile_detail: string;
  };
}

export default function DrinksPage() {
  const filteredDeals = drinks.items.map((drink: Drink) => {
    return {
      id: drink.id.toString(),
      name: drink.name,
      price: drink.price,
      image: drink.image.mobile_detail,
    };
  });

  return (
    <MenuPage title="Drinks" layout="small">
      {filteredDeals.map((item) => (
        <SmallCard key={item.id} item={item} />
      ))}
    </MenuPage>
  );
}
