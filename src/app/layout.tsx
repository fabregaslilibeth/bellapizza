import type { Metadata } from "next";
import { Roboto_Flex, Nunito_Sans } from "next/font/google";
import "./globals.css";

const roboto = Roboto_Flex({
  variable: "--font-roboto",
  subsets: ["latin"],
});

const nunito = Nunito_Sans({
  variable: "--font-nunito",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Bella Pizza",
  description: "Bella Pizza - The Best Pizza in the Philippines. Order online for delivery or pickup.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${nunito.variable} ${roboto.variable} antialiased relative min-h-screen overflow-visible`}
      >
        {children}
      </body>
    </html>
  );
}
