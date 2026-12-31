import type { Metadata, Viewport } from "next";
import { display, text } from "@/app/fonts";
import { CartProvider } from "@/context/CartContext";
import { CheckoutProvider } from "@/context/CheckoutContext";
import "./landing.css";

export const metadata: Metadata = {
  title: "Bella Pizza: half yours, half theirs",
  description: "Pick two flavours and get them on one pizza. Order half and half for delivery or pickup from Bella Pizza.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function LandingLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // The cart drawer needs the cart and checkout state; the location pop-up is left out.
  return (
    <CartProvider>
      <CheckoutProvider>
        <div className={`${display.variable} ${text.variable}`}>{children}</div>
      </CheckoutProvider>
    </CartProvider>
  );
}
