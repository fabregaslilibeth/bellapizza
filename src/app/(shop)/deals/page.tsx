"use client";

import { useState } from "react";
import { deals } from "@/data/deals";
import DealCard from "@/components/DealCard";
import MenuPage from "@/components/menu/MenuPage";

interface RawDeal {
  id: number;
  name: string;
  marketing_description: string;
  price: number;
  price_master: number;
  menu_attributes: {
    name: string;
  }[];
  image: {
    desktop_detail: string;
  };
  category: {
    name: {
      en: string;
    };
  };
}

export default function DealsPage() {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const filters = deals.info.map((category) => category.name);

  const filteredDeals = deals.items.filter((deal: RawDeal) => {
    if (activeCategory === "All") {
      return true;
    }
    return deal.menu_attributes?.[0]?.name === activeCategory;
  }).map((deal: RawDeal) => {
    return {
      id: deal.id.toString(),
      category: deal.menu_attributes?.[0]?.name,
      name: deal.name,
      description: deal.marketing_description,
      price: deal.price,
      originalPrice: deal.price_master,
      image: deal.image.desktop_detail,
    };
  });

  return (
    <MenuPage title="Deals" layout="wide" filters={filters} active={activeCategory} onFilter={setActiveCategory}>
      {filteredDeals.map((deal) => (
        <DealCard key={deal.id} deal={deal} />
      ))}
    </MenuPage>
  );
}
