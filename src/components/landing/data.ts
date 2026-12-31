import { pizza } from "@/data/pizza";
import { pasta } from "@/data/pasta";
import { wings } from "@/data/wings";
import { melts } from "@/data/melts";
import { sides } from "@/data/sides";
import { drinks } from "@/data/drinks";
import { deals } from "@/data/deals";
import storeData from "@/data/stores.json";
import type { Category, Deal, Flavour, Size, Store } from "./types";

// Read on the server only: page.tsx passes the few fields the page needs down as props.

type RawItem = {
  id: number;
  name: string;
  price?: number;
  price_master?: number;
  marketing_description?: string;
  first_layers?: { price?: number; name?: string }[] | null;
};

const itemsOf = (src: unknown) => (src as { items: RawItem[] }).items;

// Product names in the scraped data carry other brands' names. Keep them off the landing page.
const BRANDED = /kitkat|pepsi|7-up|mt dew|lipton|\bhut\b/i;

const SMALL_WORDS = new Set(["and", "with", "w/", "of", "the", "a"]);

function titleCase(raw: string) {
  return raw
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .map((w, i, all) => (i > 0 && i < all.length - 1 && SMALL_WORDS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

function lowestPrice(item: RawItem) {
  if (item.price && item.price > 0) return item.price;
  const layered = (item.first_layers ?? []).map((l) => l.price ?? 0).filter((p) => p > 0);
  return layered.length ? Math.min(...layered) : 0;
}

/* ---------- flavours for the two halves ---------- */

const CREAM = "#fff6e6";
const INK = "#24100a";

// Every colour comes from an ingredient, ordered so neighbours always contrast. Images live in public/halves/<id>.webp.
const FLAVOURS: Omit<Flavour, "name" | "prices">[] = [
  { id: 21098, short: "Spicy Pepperoni", toppings: "Pepperoni, chili flakes, mozzarella, pulpy tomato sauce", bg: "#c4281a", ink: CREAM }, // chili
  { id: 16448, short: "Cheese", toppings: "Mozzarella, parmesan and cheddar", bg: "#fbb829", ink: INK }, // melted cheddar
  { id: 16445, short: "Bacon Margherita", toppings: "Tomato, basil, bacon, cheddar, mozzarella, parmesan", bg: "#4a6b2a", ink: CREAM }, // basil
  { id: 20715, short: "Hawaiian", toppings: "Double ham, double pineapple", bg: "#ffd45c", ink: INK }, // pineapple
  { id: 20957, short: "Pepperoni", toppings: "Pepperoni and mozzarella on our pizza sauce", bg: "#d0361c", ink: CREAM }, // tomato sauce
  { id: 21101, short: "Carbonara", toppings: "Ham, bacon, mushroom, parmesan, carbonara sauce", bg: "#f6dfb0", ink: INK }, // parmesan
  { id: 21102, short: "BBQ Chicken", toppings: "BBQ chicken, mushrooms, onions, parsley, BBQ sauce", bg: "#6b2d16", ink: CREAM }, // smoky BBQ
  { id: 21564, short: "Seafood", toppings: "Shrimp, crabsticks, black olives, mozzarella, thousand islands", bg: "#f27f55", ink: INK }, // cooked prawn
  { id: 20984, short: "Veggie", toppings: "Bell peppers, mushrooms, onions, olives, pineapple", bg: "#86a03a", ink: INK }, // green pepper
  { id: 16441, short: "Supreme", toppings: "Beef, pepperoni, pork, bell pepper, onions, olives, mushrooms", bg: "#ee8f2e", ink: INK }, // baked crust
];

function sizePrices(item: RawItem): Flavour["prices"] {
  const out: Partial<Record<Size, number>> = {};
  for (const layer of item.first_layers ?? []) {
    const size = (["personal", "regular", "large"] as const).find((s) => layer.name?.toLowerCase().startsWith(s));
    if (size && layer.price) out[size] = layer.price;
  }
  return out;
}

export const flavours: Flavour[] = FLAVOURS.flatMap((f) => {
  const item = itemsOf(pizza).find((i) => i.id === f.id);
  return item ? [{ ...f, name: titleCase(item.name).replace(/^Bbq/, "BBQ"), prices: sizePrices(item) }] : [];
});

/* ---------- what sits between the halves ---------- */

function category(slug: string, label: string, src: unknown, minPrice = 50): Category {
  const prices = itemsOf(src).map(lowestPrice).filter((p) => p >= minPrice);
  return { slug, label, href: `/${slug}`, count: prices.length, from: Math.min(...prices) };
}

export const categories: Category[] = [
  category("pizza", "Pizza", pizza),
  category("pasta", "Pasta", pasta),
  category("wings", "Wings", wings),
  category("melts", "Melts", melts),
  category("sides", "Sides", sides),
  category("drinks", "Drinks", drinks, 30),
];

export const dealCount = itemsOf(deals).length;

// One deal per family ("Stuff your crust - Lovers / Supreme" count once) so the list has variety.
const seenFamilies = new Set<string>();
export const featuredDeals: Deal[] = itemsOf(deals)
  .filter((d) => !BRANDED.test(d.name) && !BRANDED.test(d.marketing_description ?? ""))
  .filter((d) => {
    const family = d.name.split(" - ")[0].trim();
    if (seenFamilies.has(family)) return false;
    seenFamilies.add(family);
    return true;
  })
  .slice(0, 4)
  .map((d) => ({
    id: d.id,
    name: titleCase(d.name.replace(/\s*-\s*/g, ", ")),
    price: d.price ?? 0,
    was: d.price_master && d.price && d.price_master > d.price ? d.price_master : undefined,
  }));

// The store list mixes two shapes: { name, phone } and { store, numbers }.
type RawStore = { name?: string; store?: string; hours: string; phone?: string; numbers?: string[] };

export const stores: Store[] = (storeData as RawStore[]).map((s) => ({
  name: (s.name ?? s.store ?? "").replace(/^Bella Pizza\s+/i, ""),
  hours: s.hours,
  phone: s.phone ?? (s.numbers ?? []).join(" / "),
}));
