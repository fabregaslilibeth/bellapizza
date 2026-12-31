import { Anybody, Onest } from "next/font/google";

// Shared by the landing page and the profile page.

// Anybody's width axis is what lets every flavour name on the landing page fill its half of the screen.
export const display = Anybody({
  subsets: ["latin"],
  variable: "--f-display",
  axes: ["wdth"],
});

export const text = Onest({
  subsets: ["latin", "latin-ext"],
  variable: "--f-text",
});
