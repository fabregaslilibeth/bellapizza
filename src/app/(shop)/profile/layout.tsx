import type { Metadata } from "next";
import { display, text } from "@/app/fonts";

export const metadata: Metadata = { title: "Your profile | Bella Pizza" };

export default function ProfileLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className={`${display.variable} ${text.variable}`}>{children}</div>;
}
