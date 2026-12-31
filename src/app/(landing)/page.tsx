import CartDisplay from "@/components/CartDisplay";
import HalfAndHalf from "@/components/landing/HalfAndHalf";
import { categories, dealCount, featuredDeals, flavours, stores } from "@/components/landing/data";

export default function Home() {
  return (
    <>
      <HalfAndHalf
        flavours={flavours}
        categories={categories}
        deals={featuredDeals}
        dealCount={dealCount}
        stores={stores}
      />
      <CartDisplay />
    </>
  );
}
