"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { FiMinus, FiPlus, FiTrash2 } from "react-icons/fi";
import { useCart } from "@/context/CartContext";
import { useCheckout } from "@/context/CheckoutContext";
import { peso } from "@/components/landing/types";
import ui from "@/components/profile/profile.module.css";
import type { CartItem } from "@/types";
import CheckoutModal from "./Checkout/CheckoutModal";
import Sheet, { EASE } from "./shell/Sheet";
import s from "./shell/shell.module.css";

export default function CartDisplay() {
  const { cart, loading, removeFromCart, updateQuantity, clearCart, getCartTotal, isCartOpen, setIsCartOpen } =
    useCart();
  const { setIsCheckoutOpen, calculateDeliveryFee } = useCheckout();

  if (loading) return null;

  const items = cart?.items ?? [];
  const count = cart?.itemCount ?? 0;
  const close = () => setIsCartOpen(false);
  const setQuantity = (item: CartItem, n: number) => (n > 0 ? updateQuantity(item.id, n) : removeFromCart(item.id));

  return (
    <>
      <Sheet
        open={isCartOpen}
        onClose={close}
        title="Your cart"
        side="right"
        header={
          <header className={s.cartHead}>
            <h2>Your cart</h2>
            <p aria-live="polite">{count === 1 ? "1 item" : `${count} items`}</p>
            <svg viewBox="0 0 400 54" preserveAspectRatio="none" aria-hidden>
              <path d="M0 0H400V10C392 10 390 30 380 30S368 12 356 12C330 12 326 10 316 10S304 52 292 52S280 14 268 14C240 14 236 8 222 8S208 26 198 26S186 10 172 10C150 10 142 12 130 12S118 44 106 44S94 10 82 10C66 10 62 10 52 10S40 22 30 22S18 10 0 10Z" />
            </svg>
          </header>
        }
      >
        {items.length === 0 ? (
          <div className={s.cartEmpty}>
            <p>Nothing in here yet. Hungry?</p>
            <Link href="/pizza" className={ui.primary} onClick={close}>
              See the pizzas
            </Link>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/menu/20957.webp" alt="" />
          </div>
        ) : (
          <>
            <ul className={s.cartList}>
              <AnimatePresence initial={false}>
                {items.map((item) => (
                  <motion.li
                    key={item.id}
                    className={s.cartItem}
                    layout="position"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, x: 60 }}
                    transition={{ duration: 0.25, ease: EASE }}
                  >
                    <Image src={item.image} alt="" width={84} height={84} />
                    <div>
                      <h3>{item.name}</h3>
                      <p>{peso(item.price)} each</p>
                      <div className={s.cartRow}>
                        <div className={s.stepper} role="group" aria-label={`Quantity of ${item.name}`}>
                          <button
                            type="button"
                            onClick={() => setQuantity(item, item.quantity - 1)}
                            aria-label={item.quantity > 1 ? "One less" : "Remove"}
                          >
                            {item.quantity > 1 ? <FiMinus /> : <FiTrash2 />}
                          </button>
                          <span>{item.quantity}</span>
                          <button type="button" onClick={() => setQuantity(item, item.quantity + 1)} aria-label="One more">
                            <FiPlus />
                          </button>
                        </div>
                        {item.quantity > 1 && (
                          <button type="button" className={s.link} onClick={() => removeFromCart(item.id)}>
                            Remove
                          </button>
                        )}
                        <strong>{peso(item.price * item.quantity)}</strong>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <footer className={s.cartFoot}>
              <div>
                <span>Delivery adds {peso(calculateDeliveryFee())}</span>
                <button type="button" className={s.link} onClick={clearCart}>
                  Empty cart
                </button>
              </div>
              <button type="button" className={s.checkout} onClick={() => setIsCheckoutOpen(true)}>
                <span>Checkout</span>
                <span>{peso(getCartTotal())}</span>
              </button>
            </footer>
          </>
        )}
      </Sheet>
      <CheckoutModal />
    </>
  );
}
