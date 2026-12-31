import { FiCreditCard } from "react-icons/fi";
import { MdPayments, MdPhoneIphone } from "react-icons/md";
import type { PaymentMethod } from "@/types";

export const PAYMENTS = {
  cash: { label: "Cash on delivery", note: "Pay the rider when your food arrives", Icon: MdPayments },
  gcash: { label: "GCash", note: "Pay from your GCash wallet", Icon: MdPhoneIphone },
  paymaya: { label: "Maya", note: "Pay from your Maya wallet", Icon: MdPhoneIphone },
  card: { label: "Credit or debit card", note: "", Icon: FiCreditCard },
};

export const paymentNote = (m: PaymentMethod) =>
  m.type === "card" && m.cardNumber ? `Ends in ${m.cardNumber.slice(-4)}` : PAYMENTS[m.type].note;
