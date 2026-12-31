"use client";

import { useState } from "react";
import ItemCard from "@/components/ItemCard";
import MenuPage from "@/components/menu/MenuPage";
import { pasta } from "@/data/pasta";

interface RawPasta {
  id: number;
  name: string;
  marketing_description: string;
  price: number;
  price_master: number;
  menu_attributes: {
    name: string;
  }[];
  image: {
    desktop_thumbnail: string;
  };
  category: {
    name: {
      en: string;
    };
  };
  first_layers?: Array<{
    id: number;
    name: string;
    short_name: string;
    price: number;
    price_master: number;
  }> | null;
}

export default function PastaPage() {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const filters = pasta.info.map((category) => category.name);

  const filteredItems = pasta.items.filter((deal: RawPasta) => {
    if (activeCategory === "All") {
      return true;
    }
    return deal.menu_attributes?.[0]?.name === activeCategory;
  }).map((deal: RawPasta) => {
    return {
      id: deal.id.toString(),
      category: deal.menu_attributes?.[0]?.name,
      name: deal.name,
      description: deal.marketing_description,
      price: deal.price,
      originalPrice: deal.price_master,
      image: deal.image.desktop_thumbnail,
      variations: deal.first_layers ? deal.first_layers.map(layer => ({
        id: layer.id.toString(),
        short_name: layer.short_name,
        price: layer.price
      })).sort((a, b) => a.price - b.price) : [],
    };
  });

  return (
    <MenuPage title="Pasta" layout="wide" filters={filters} active={activeCategory} onFilter={setActiveCategory}>
      {filteredItems.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </MenuPage>
  );
}
