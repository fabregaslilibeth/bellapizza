# Bella Pizza landing page: Half & Half

Date: 2026-12-31 · Status: built · Replaces the 2026-11-15 poster design

## Intent

The earlier landing page used sections shared by most of our other sites (poster hero, scroll-fill paragraph, counters, hover list, sideways cards, marquee, giant footer word). This one takes its structure from the product: a pizza you can order in two halves.

## Approaches considered

- **Half & Half (chosen):** one fixed screen, no scrolling sections. The pizza is the interface.
- **The Takeaway Menu:** a folded leaflet that opens as you scroll. More information at once, but print-led like Halden.

## How it works

- Each side of the screen is a plane of colour carrying a half pizza, its toppings and its name. Planes turn around the pizza's centre: drag, wheel, tap, the arrow buttons, or the left/right arrow keys.
- Flavour names use Anybody's width axis to fill their half (`FitName.tsx`).
- The order bar shows both flavours, size and price. **Price rule: the dearer half's price.** The cart id sorts the two flavour ids, so A+B and B+A are one line.
- Menu and Stores pull the halves apart, with cheese strands, and show their content in the gap.
- `prefers-reduced-motion` removes the spins, slides and wheel turning.

## Files

- `src/app/(landing)/`: fonts, metadata, page.
- `src/components/landing/`: `data.ts` (server-side menu data and the flavour list with colours), `HalfAndHalf.tsx` (state, nav, order bar), `Side.tsx` (turning planes), `Gap.tsx` (menu and stores), `Strands.tsx`, `FitName.tsx`.
- `public/halves/<id>.webp`: half-pizza cutouts, 640×1280, stitched from the three crops of each menu photo. `public/halves/cart/<low>-<high>.webp`: cart thumbnails for every pair.

To add a flavour: add its cutout and cart thumbnails, then a row in `FLAVOURS` in `data.ts`.
