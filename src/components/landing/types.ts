export type Size = "personal" | "regular" | "large";

export const SIZES: { key: Size; label: string; inches: number }[] = [
  { key: "personal", label: "Personal", inches: 6 },
  { key: "regular", label: "Regular", inches: 9 },
  { key: "large", label: "Large", inches: 12 },
];

export type Flavour = {
  id: number;
  /** Name on the shop menu, e.g. "Pepperoni Lovers". */
  name: string;
  /** Name set in giant type, e.g. "Pepperoni". */
  short: string;
  toppings: string;
  bg: string;
  ink: string;
  prices: Partial<Record<Size, number>>;
};

export type Category = { slug: string; label: string; href: string; count: number; from: number };
export type Deal = { id: number; name: string; price: number; was?: number };
export type Store = { name: string; hours: string; phone: string };

export const peso = (n: number) => `₱${n.toLocaleString("en-PH")}`;
