"use client";

import { useState } from "react";
import ItemCard from "@/components/ItemCard";
import MenuPage from "@/components/menu/MenuPage";
import { PIZZA_COLORS } from "@/components/menu/colors";
import { pizza } from "@/data/pizza";

interface RawPizza {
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

export default function PizzaPage() {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const filters = pizza.info.map((category) => category.name);

  const filteredItems = pizza.items.filter((deal: RawPizza) => {
    if (activeCategory === "All") {
      return true;
    }
    return deal.menu_attributes?.[0]?.name === activeCategory;
  }).map((deal: RawPizza) => {
    return {
      id: deal.id.toString(),
      category: deal.menu_attributes?.[0]?.name,
      name: deal.name,
      description: deal.marketing_description,
      price: deal.price,
      originalPrice: deal.price_master,
      image: deal.image.desktop_thumbnail,
      cutout: `/menu/${deal.id}.webp`,
      color: PIZZA_COLORS[deal.id],
      variations: deal.first_layers ? deal.first_layers.map(layer => ({
        id: layer.id.toString(),
        short_name: layer.short_name,
        price: layer.price
      })).sort((a, b) => a.price - b.price) : [],
    };
  });

  return (
    <MenuPage title="Pizza" layout="wide" filters={filters} active={activeCategory} onFilter={setActiveCategory}>
      {filteredItems.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </MenuPage>
  );
}
