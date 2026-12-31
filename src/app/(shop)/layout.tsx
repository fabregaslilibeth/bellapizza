import Navbar from "@/components/Navbar";
import { OrderPreferenceProvider } from "@/context/OrderPreferenceContext";
import { CartProvider } from "@/context/CartContext";
import { CheckoutProvider } from "@/context/CheckoutContext";
import ChangeAddress from "@/components/Locator/ChangeAddress";
import Locator from "@/components/Locator";
import NearestStores from "@/components/Locator/NearestStores";
import OrderPreferenceDisplay from "@/components/OrderPreferenceDisplay";
import CartDisplay from "@/components/CartDisplay";

export default function ShopLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <OrderPreferenceProvider>
      <CartProvider>
        <CheckoutProvider>
          <OrderPreferenceDisplay />
          <Navbar />
          <Locator />
          <ChangeAddress />
          <NearestStores />
          <CartDisplay />
          {children}
        </CheckoutProvider>
      </CartProvider>
    </OrderPreferenceProvider>
  );
}
